import type {ExpressionId} from '../components/character/characterFace/face-types';

export type CharacterSpeakerId = 'alice' | 'patchouli';
export type NarratorSpeakerId = 'kenji';
export type SpeakerId = CharacterSpeakerId | NarratorSpeakerId;

export type ScriptStartRef = {
  ref: 'video.start' | `${string}.start` | `${string}.end`;
  offset?: number;
};

export type SubtitlePosition = 'top' | 'center';
export type SubtitleVariant = 'primary' | 'secondary' | 'tertiary';

export type ScriptComponentName =
  | 'Speech'
  | 'Subtitle'
  | 'Bgm'
  | 'Sfx'
  | 'Movie'
  | 'Background';

export type ScriptSpeechProps = {
  speaker: SpeakerId;
  text: string;
  expression?: ExpressionId;
  /** generate:voiceover 後のスナップショットのみ。作者台本には書かない */
  audioFile?: string;
};

export type ScriptSubtitleProps = {
  position: SubtitlePosition;
  variant: SubtitleVariant;
  text: string;
};

export type ScriptBgmProps = {
  file: string;
};

export type ScriptSfxProps = {
  file: string;
};

export type ScriptMovieProps = {
  file: string;
};

export type ScriptBackgroundProps = {
  file: string;
};

export type ScriptSpeechEvent = {
  id: string;
  component: 'Speech';
  start: ScriptStartRef;
  props: ScriptSpeechProps;
};

export type ScriptSubtitleEvent = {
  id: string;
  component: 'Subtitle';
  start: ScriptStartRef;
  end: ScriptStartRef;
  props: ScriptSubtitleProps;
};

export type ScriptBgmEvent = {
  id: string;
  component: 'Bgm';
  start: ScriptStartRef;
  /** 省略時は動画末尾まで。指定時はその参照まで再生 */
  end?: ScriptStartRef;
  props: ScriptBgmProps;
};

export type ScriptSfxEvent = {
  id: string;
  component: 'Sfx';
  start: ScriptStartRef;
  props: ScriptSfxProps;
};

export type ScriptMovieEvent = {
  id: string;
  component: 'Movie';
  start: ScriptStartRef;
  props: ScriptMovieProps;
};

export type ScriptBackgroundEvent = {
  id: string;
  component: 'Background';
  start: ScriptStartRef;
  /** 省略時は動画末尾まで。指定時はその参照まで表示 */
  end?: ScriptStartRef;
  props: ScriptBackgroundProps;
};

export type ScriptEvent =
  | ScriptSpeechEvent
  | ScriptSubtitleEvent
  | ScriptBgmEvent
  | ScriptSfxEvent
  | ScriptMovieEvent
  | ScriptBackgroundEvent;

export type VideoScript = {
  version: 2;
  events: ScriptEvent[];
};

export type ResolvedSpeechEvent = {
  id: string;
  component: 'Speech';
  startSeconds: number;
  durationSeconds: number;
  props: ScriptSpeechProps & {language: 'fr' | 'ja'};
};

export type ResolvedSubtitleEvent = {
  id: string;
  component: 'Subtitle';
  startSeconds: number;
  durationSeconds: number;
  props: ScriptSubtitleProps;
};

export type ResolvedBgmEvent = {
  id: string;
  component: 'Bgm';
  startSeconds: number;
  /** 省略時はコンポジション末尾まで */
  durationSeconds?: number;
  props: ScriptBgmProps;
};

export type ResolvedSfxEvent = {
  id: string;
  component: 'Sfx';
  startSeconds: number;
  durationSeconds: number;
  props: ScriptSfxProps;
};

export type ResolvedMovieEvent = {
  id: string;
  component: 'Movie';
  startSeconds: number;
  durationSeconds: number;
  props: ScriptMovieProps;
};

export type ResolvedBackgroundEvent = {
  id: string;
  component: 'Background';
  startSeconds: number;
  /** 省略時はコンポジション末尾まで */
  durationSeconds?: number;
  props: ScriptBackgroundProps;
};

export type ResolvedEvent =
  | ResolvedSpeechEvent
  | ResolvedSubtitleEvent
  | ResolvedBgmEvent
  | ResolvedSfxEvent
  | ResolvedMovieEvent
  | ResolvedBackgroundEvent;

export type VoiceoverManifest = {
  compositionId: string;
  generatedAt: string;
  sourceScript: string;
  /** 生成時の台本スナップショット（Speech に audioFile を付与） */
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
