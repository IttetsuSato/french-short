import type {ExpressionId} from '../components/character/characterFace/face-types';

export type SpeakerId = 'alice' | 'patchouli';

export type ScriptStartRef = {
  ref: 'video.start' | `${string}.start` | `${string}.end`;
  offset?: number;
};

export type SubtitleVariant = 'question' | 'answer';

export type ScriptSpeechEvent = {
  id: string;
  type: 'speech';
  speaker: SpeakerId;
  text: string;
  start: ScriptStartRef;
  expression?: ExpressionId;
};

export type ScriptSubtitleEvent = {
  id: string;
  type: 'subtitle';
  variant: SubtitleVariant;
  text: string;
  start: ScriptStartRef;
  end: ScriptStartRef;
};

export type ScriptBgmEvent = {
  id: string;
  type: 'bgm';
  file: string;
  start: ScriptStartRef;
};

export type ScriptSfxEvent = {
  id: string;
  type: 'sfx';
  file: string;
  start: ScriptStartRef;
};

export type ScriptEvent =
  | ScriptSpeechEvent
  | ScriptSubtitleEvent
  | ScriptBgmEvent
  | ScriptSfxEvent;

export type VideoScript = {
  version: 1;
  events: ScriptEvent[];
};

export type ResolvedSpeechEvent = {
  id: string;
  type: 'speech';
  speaker: SpeakerId;
  text: string;
  language: 'fr' | 'ja';
  startSeconds: number;
  durationSeconds: number;
  audioFile?: string;
  expression?: ExpressionId;
};

export type ResolvedSubtitleEvent = {
  id: string;
  type: 'subtitle';
  variant: SubtitleVariant;
  text: string;
  language: 'fr' | 'ja';
  startSeconds: number;
  durationSeconds: number;
};

export type ResolvedBgmEvent = {
  id: string;
  type: 'bgm';
  file: string;
  startSeconds: number;
};

export type ResolvedSfxEvent = {
  id: string;
  type: 'sfx';
  file: string;
  startSeconds: number;
  durationSeconds: number;
};

export type ResolvedEvent =
  | ResolvedSpeechEvent
  | ResolvedSubtitleEvent
  | ResolvedBgmEvent
  | ResolvedSfxEvent;

export type FrenchShortProps = {
  events: ResolvedEvent[];
  durationInFrames: number;
  /** コードで true/false を切り替えてセーフエリアガイドを確認する */
  showSafeAreaGuide: boolean;
};

export type VoiceoverManifest = {
  compositionId: string;
  generatedAt: string;
  sourceScript: string;
  speeches: Array<{
    id: string;
    speaker: SpeakerId;
    text: string;
    language: 'fr' | 'ja';
    audioFile: string;
  }>;
};
