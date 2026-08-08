import {
  EXPRESSION_IDS,
  type ExpressionId,
} from '../components/character/characterFace/face-types';
import {SPEAKER_IDS} from './constants';
import type {
  ScriptBgmEvent,
  ScriptEvent,
  ScriptSfxEvent,
  ScriptSpeechEvent,
  ScriptStartRef,
  SpeakerId,
  VideoScript,
} from './types';

const EXPRESSION_ID_SET = new Set<string>(EXPRESSION_IDS);

const isSpeakerId = (value: string): value is SpeakerId =>
  SPEAKER_IDS.has(value as SpeakerId);

const isExpressionId = (value: string): value is ExpressionId =>
  EXPRESSION_ID_SET.has(value);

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

const parseSpeechEvent = (
  raw: Record<string, unknown>,
  index: number,
): ScriptSpeechEvent => {
  const context = `events[${index}]`;

  if (typeof raw.id !== 'string' || !raw.id) {
    throw new Error(`Missing id at ${context}`);
  }

  if (typeof raw.text !== 'string' || !raw.text.trim()) {
    throw new Error(`Missing text at ${context} (${raw.id})`);
  }

  if (typeof raw.speaker !== 'string' || !isSpeakerId(raw.speaker)) {
    throw new Error(
      `Invalid speaker "${String(raw.speaker)}" at ${context} (${raw.id}). Use: ${[...SPEAKER_IDS].join(', ')}`,
    );
  }

  const event: ScriptSpeechEvent = {
    id: raw.id,
    type: 'speech',
    speaker: raw.speaker,
    text: raw.text.trim(),
    start: parseStartRef(raw.start, context),
  };

  if (raw.expression !== undefined) {
    if (typeof raw.expression !== 'string' || !isExpressionId(raw.expression)) {
      throw new Error(
        `Invalid expression "${String(raw.expression)}" at ${context} (${raw.id}). Use: ${EXPRESSION_IDS.join(', ')}`,
      );
    }

    event.expression = raw.expression;
  }

  return event;
};

const parseAudioEvent = (
  raw: Record<string, unknown>,
  index: number,
  type: 'bgm' | 'sfx',
): ScriptBgmEvent | ScriptSfxEvent => {
  const context = `events[${index}]`;

  if (typeof raw.id !== 'string' || !raw.id) {
    throw new Error(`Missing id at ${context}`);
  }

  if (typeof raw.file !== 'string' || !raw.file.trim()) {
    throw new Error(`Missing file at ${context} (${raw.id})`);
  }

  return {
    id: raw.id,
    type,
    file: raw.file.trim(),
    start: parseStartRef(raw.start, context),
  };
};

const parseEvent = (value: unknown, index: number): ScriptEvent => {
  if (!isRecord(value)) {
    throw new Error(`Invalid event at index ${index}`);
  }

  if (typeof value.type !== 'string') {
    throw new Error(`Missing type at events[${index}]`);
  }

  switch (value.type) {
    case 'speech':
      return parseSpeechEvent(value, index);
    case 'bgm':
      return parseAudioEvent(value, index, 'bgm');
    case 'sfx':
      return parseAudioEvent(value, index, 'sfx');
    default:
      throw new Error(
        `Unknown event type "${value.type}" at events[${index}]`,
      );
  }
};

export const parseScript = (raw: unknown): VideoScript => {
  if (!isRecord(raw)) {
    throw new Error('Script must be a JSON object');
  }

  if (raw.version !== 1) {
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
    version: 1,
    events,
  };
};

export const parseScriptJson = (raw: string): VideoScript =>
  parseScript(JSON.parse(raw) as unknown);
