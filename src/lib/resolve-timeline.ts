import {
  DEFAULT_SPEECH_DURATION_SECONDS,
  DEFAULT_SFX_DURATION_SECONDS,
} from './constants';
import {detectLanguage} from './detect-language';
import type {
  ResolvedEvent,
  ScriptEvent,
  ScriptStartRef,
  ScriptSubtitleEvent,
  VideoScript,
} from './types';

export type DurationMap = Record<string, number>;

const START_REF_PATTERN = /^(.+)\.(start|end)$/;

const isSubtitleEvent = (event: ScriptEvent): event is ScriptSubtitleEvent =>
  event.type === 'subtitle';

const resolveStartSeconds = (
  startRef: ScriptStartRef,
  starts: Map<string, number>,
  durations: Map<string, number>,
): number => {
  const offset = startRef.offset ?? 0;

  if (startRef.ref === 'video.start') {
    return offset;
  }

  const match = START_REF_PATTERN.exec(startRef.ref);

  if (!match) {
    throw new Error(`Invalid start reference: ${startRef.ref}`);
  }

  const [, eventId, anchor] = match;
  const start = starts.get(eventId);

  if (start === undefined) {
    throw new Error(`Start time for "${eventId}" is not resolved yet`);
  }

  const duration = durations.get(eventId) ?? 0;
  const anchorSeconds = anchor === 'start' ? start : start + duration;

  return anchorSeconds + offset;
};

const resolveStarts = (
  events: ScriptEvent[],
  durations: Map<string, number>,
): Map<string, number> => {
  const starts = new Map<string, number>();
  const maxPasses = events.length + 1;

  for (let pass = 0; pass < maxPasses; pass++) {
    let resolvedInPass = 0;

    for (const event of events) {
      if (starts.has(event.id)) {
        continue;
      }

      try {
        starts.set(
          event.id,
          resolveStartSeconds(event.start, starts, durations),
        );
        resolvedInPass++;
      } catch {
        // Dependency not ready yet.
      }
    }

    if (resolvedInPass === 0) {
      break;
    }
  }

  const unresolved = events
    .map((event) => event.id)
    .filter((id) => !starts.has(id));

  if (unresolved.length > 0) {
    throw new Error(
      `Could not resolve start times for: ${unresolved.join(', ')}`,
    );
  }

  return starts;
};

export const resolveTimeline = (
  script: VideoScript,
  speechDurations: DurationMap = {},
  sfxDurations: DurationMap = {},
  speechAudioFiles: Record<string, string> = {},
): ResolvedEvent[] => {
  const durations = new Map<string, number>();
  const timelineEvents = script.events.filter((event) => !isSubtitleEvent(event));
  const subtitleEvents = script.events.filter(isSubtitleEvent);

  for (const event of timelineEvents) {
    if (event.type === 'speech') {
      durations.set(
        event.id,
        speechDurations[event.id] ?? DEFAULT_SPEECH_DURATION_SECONDS,
      );
      continue;
    }

    if (event.type === 'sfx') {
      durations.set(
        event.id,
        sfxDurations[event.id] ?? DEFAULT_SFX_DURATION_SECONDS,
      );
    }
  }

  const starts = resolveStarts(timelineEvents, durations);

  for (const event of subtitleEvents) {
    const startSeconds = resolveStartSeconds(event.start, starts, durations);
    const endSeconds = resolveStartSeconds(event.end, starts, durations);

    if (endSeconds <= startSeconds) {
      throw new Error(
        `Subtitle "${event.id}" end (${endSeconds}) must be after start (${startSeconds})`,
      );
    }

    starts.set(event.id, startSeconds);
    durations.set(event.id, endSeconds - startSeconds);
  }

  return script.events.map((event) => {
    const startSeconds = starts.get(event.id)!;

    if (event.type === 'speech') {
      const durationSeconds = durations.get(event.id)!;

      return {
        id: event.id,
        type: 'speech',
        speaker: event.speaker,
        text: event.text,
        language: detectLanguage(event.text),
        startSeconds,
        durationSeconds,
        audioFile: speechAudioFiles[event.id],
        expression: event.expression,
      };
    }

    if (isSubtitleEvent(event)) {
      return {
        id: event.id,
        type: 'subtitle',
        variant: event.variant,
        text: event.text,
        language: detectLanguage(event.text),
        startSeconds,
        durationSeconds: durations.get(event.id)!,
      };
    }

    if (event.type === 'sfx') {
      return {
        id: event.id,
        type: 'sfx',
        file: event.file,
        startSeconds,
        durationSeconds: durations.get(event.id)!,
      };
    }

    return {
      id: event.id,
      type: 'bgm',
      file: event.file,
      startSeconds,
    };
  });
};

export const getTimelineDurationSeconds = (events: ResolvedEvent[]): number => {
  let maxEnd = 0;

  for (const event of events) {
    if (event.type === 'bgm') {
      continue;
    }

    maxEnd = Math.max(maxEnd, event.startSeconds + event.durationSeconds);
  }

  return maxEnd;
};
