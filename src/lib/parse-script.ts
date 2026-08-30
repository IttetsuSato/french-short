import {
  EXPRESSION_IDS,
  type ExpressionId,
} from '../components/character/characterFace/face-types';
import {SPEAKER_IDS} from './constants';
import type {
  ScriptBgmEvent,
  ScriptBackgroundEvent,
  ScriptEvent,
  ScriptMovieEvent,
  ScriptSfxEvent,
  ScriptSpeechEvent,
  ScriptStartRef,
  ScriptSubtitleEvent,
  SpeakerId,
  SubtitlePosition,
  SubtitleVariant,
  VideoScript,
} from './types';

const EXPRESSION_ID_SET = new Set<string>(EXPRESSION_IDS);
const SUBTITLE_POSITIONS = new Set<SubtitlePosition>(['top', 'center']);
const SUBTITLE_VARIANTS = new Set<SubtitleVariant>([
  'primary',
  'secondary',
  'tertiary',
]);

const isSpeakerId = (value: string): value is SpeakerId =>
  SPEAKER_IDS.has(value as SpeakerId);

const isExpressionId = (value: string): value is ExpressionId =>
  EXPRESSION_ID_SET.has(value);

const isSubtitlePosition = (value: string): value is SubtitlePosition =>
  SUBTITLE_POSITIONS.has(value as SubtitlePosition);

const isSubtitleVariant = (value: string): value is SubtitleVariant =>
  SUBTITLE_VARIANTS.has(value as SubtitleVariant);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseStartRef = (value: unknown, context: string): ScriptStartRef => {
  if (!isRecord(value) || typeof value.ref !== 'string') {
    throw new Error(`Invalid start reference at ${context}`);
  }

  const start: ScriptStartRef = {ref: value.ref as ScriptStartRef['ref']};

  if (value.offset !== undefined) {
    if (typeof value.offset !== 'number' || Number.isNaN(value.offset)) {
      throw new Error(`Invalid offset at ${context}`);
    }

    start.offset = value.offset;
  }

  return start;
};

const requireId = (raw: Record<string, unknown>, context: string): string => {
  if (typeof raw.id !== 'string' || !raw.id) {
    throw new Error(`Missing id at ${context}`);
  }

  return raw.id;
};

const requireProps = (
  raw: Record<string, unknown>,
  context: string,
  id: string,
): Record<string, unknown> => {
  if (!isRecord(raw.props)) {
    throw new Error(`Missing props at ${context} (${id})`);
  }

  return raw.props;
};

const parseSpeechEvent = (
  raw: Record<string, unknown>,
  index: number,
): ScriptSpeechEvent => {
  const context = `events[${index}]`;
  const id = requireId(raw, context);
  const props = requireProps(raw, context, id);

  if (typeof props.text !== 'string' || !props.text.trim()) {
    throw new Error(`Missing props.text at ${context} (${id})`);
  }

  if (typeof props.speaker !== 'string' || !isSpeakerId(props.speaker)) {
    throw new Error(
      `Invalid props.speaker "${String(props.speaker)}" at ${context} (${id}). Use: ${[...SPEAKER_IDS].join(', ')}`,
    );
  }

  const event: ScriptSpeechEvent = {
    id,
    component: 'Speech',
    start: parseStartRef(raw.start, `${context}.start`),
    props: {
      speaker: props.speaker,
      text: props.text.trim(),
    },
  };

  if (props.expression !== undefined) {
    if (props.speaker === 'kenji') {
      throw new Error(
        `props.expression is not allowed for narrator speaker kenji at ${context} (${id})`,
      );
    }

    if (
      typeof props.expression !== 'string' ||
      !isExpressionId(props.expression)
    ) {
      throw new Error(
        `Invalid props.expression "${String(props.expression)}" at ${context} (${id}). Use: ${EXPRESSION_IDS.join(', ')}`,
      );
    }

    event.props.expression = props.expression;
  }

  if (props.audioFile !== undefined) {
    if (typeof props.audioFile !== 'string' || !props.audioFile.trim()) {
      throw new Error(
        `Invalid props.audioFile at ${context} (${id}). Use a non-empty string.`,
      );
    }

    event.props.audioFile = props.audioFile.trim();
  }

  return event;
};

const parseSubtitleEvent = (
  raw: Record<string, unknown>,
  index: number,
): ScriptSubtitleEvent => {
  const context = `events[${index}]`;
  const id = requireId(raw, context);
  const props = requireProps(raw, context, id);

  if (typeof props.text !== 'string' || props.text.length === 0) {
    throw new Error(`Missing props.text at ${context} (${id})`);
  }

  if (
    typeof props.position !== 'string' ||
    !isSubtitlePosition(props.position)
  ) {
    throw new Error(
      `Invalid props.position "${String(props.position)}" at ${context} (${id}). Use: ${[...SUBTITLE_POSITIONS].join(', ')}`,
    );
  }

  if (typeof props.variant !== 'string' || !isSubtitleVariant(props.variant)) {
    throw new Error(
      `Invalid props.variant "${String(props.variant)}" at ${context} (${id}). Use: ${[...SUBTITLE_VARIANTS].join(', ')}`,
    );
  }

  return {
    id,
    component: 'Subtitle',
    start: parseStartRef(raw.start, `${context}.start`),
    end: parseStartRef(raw.end, `${context}.end`),
    props: {
      position: props.position,
      variant: props.variant,
      text: props.text,
    },
  };
};

const parseAudioEvent = <T extends 'Bgm' | 'Sfx' | 'Movie' | 'Background'>(
  raw: Record<string, unknown>,
  index: number,
  component: T,
): Extract<
  ScriptBgmEvent | ScriptSfxEvent | ScriptMovieEvent | ScriptBackgroundEvent,
  {component: T}
> => {
  const context = `events[${index}]`;
  const id = requireId(raw, context);
  const props = requireProps(raw, context, id);

  if (typeof props.file !== 'string' || !props.file.trim()) {
    throw new Error(`Missing props.file at ${context} (${id})`);
  }

  return {
    id,
    component,
    start: parseStartRef(raw.start, `${context}.start`),
    props: {
      file: props.file.trim(),
    },
  } as Extract<
    ScriptBgmEvent | ScriptSfxEvent | ScriptMovieEvent | ScriptBackgroundEvent,
    {component: T}
  >;
};

const parseEvent = (value: unknown, index: number): ScriptEvent => {
  if (!isRecord(value)) {
    throw new Error(`Invalid event at index ${index}`);
  }

  if (typeof value.component !== 'string') {
    throw new Error(`Missing component at events[${index}]`);
  }

  switch (value.component) {
    case 'Speech':
      return parseSpeechEvent(value, index);
    case 'Subtitle':
      return parseSubtitleEvent(value, index);
    case 'Bgm': {
      const bgm = parseAudioEvent(value, index, 'Bgm');
      if (value.end !== undefined) {
        return {
          ...bgm,
          end: parseStartRef(value.end, `events[${index}].end`),
        };
      }
      return bgm;
    }
    case 'Background': {
      const background = parseAudioEvent(value, index, 'Background');
      if (value.end !== undefined) {
        return {
          ...background,
          end: parseStartRef(value.end, `events[${index}].end`),
        };
      }
      return background;
    }
    case 'Sfx':
      return parseAudioEvent(value, index, 'Sfx');
    case 'Movie':
      return parseAudioEvent(value, index, 'Movie');
    default:
      throw new Error(
        `Unknown component "${value.component}" at events[${index}]`,
      );
  }
};

export const parseScript = (raw: unknown): VideoScript => {
  if (!isRecord(raw)) {
    throw new Error('Script must be a JSON object');
  }

  if (raw.version !== 2) {
    throw new Error(`Unsupported script version: ${String(raw.version)}`);
  }

  if (!Array.isArray(raw.events) || raw.events.length === 0) {
    throw new Error('Script must include at least one event');
  }

  const events = raw.events.map(parseEvent);
  const ids = new Set<string>();

  for (const event of events) {
    if (ids.has(event.id)) {
      throw new Error(`Duplicate event id: ${event.id}`);
    }

    ids.add(event.id);
  }

  return {
    version: 2,
    events,
  };
};

export const parseScriptJson = (raw: string): VideoScript =>
  parseScript(JSON.parse(raw) as unknown);
