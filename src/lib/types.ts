import type {ExpressionId} from '../components/character/characterFace/face-types';

export type SpeakerId = 'alice' | 'patchouli';

export type ScriptStartRef = {
  ref: 'video.start' | `${string}.start` | `${string}.end`;
  offset?: number;
};

export type SubtitleVariant = 'question' | 'question_anchor' | 'answer';

export type ScriptSpeechEvent = {
  id: string;
  type: 'speech';
  speaker: SpeakerId;
  text: string;
  start: ScriptStartRef;
  expression?: ExpressionId;
  /** generate:voiceover 後のスナップショットのみ。作者台本には書かない */
  audioFile?: string;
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

export type VoiceoverManifest = {
  compositionId: string;
  generatedAt: string;
  sourceScript: string;
  /** 生成時の台本スナップショット（speech に audioFile を付与） */
  script: VideoScript;
};

export type FrenchShortProps = {
  events: ResolvedEvent[];
  durationInFrames: number;
  /** BGM 再生。未指定時は true（render 安全側）。CLI が .env / mode で注入 */
  enableBgm?: boolean;
  /** セーフエリアガイド。未指定時は false。CLI が .env で注入 */
  showSafeAreaGuide?: boolean;
  /** remotion-cli が --manifest から注入 */
  manifestId?: string;
  /** remotion-cli が manifest/<id>.json の内容を注入 */
  manifest?: VoiceoverManifest;
};
