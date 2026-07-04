export type SpeakerId = 'alice' | 'patchouli';

export type LineKind = 'dialogue' | 'sfx';

export type ScriptLine = {
  id: string;
  kind: LineKind;
  speakerLabel: string;
  text: string;
  /** dialogue のみ */
  speaker?: SpeakerId;
  /** dialogue のみ */
  language?: 'fr' | 'ja';
  /** sfx のみ — public/ 以下のパス（例: sfx/right.mp3） */
  sfxFile?: string;
};

export type FrenchShortProps = {
  lines: ScriptLine[];
  /** 各セリフの表示フレーム数（音声生成後は calculateMetadata で上書き） */
  lineDurationsInFrames: number[];
  /** dialogue 行のみ MP3 ファイル名。sfx 行は空文字 */
  audioFiles: string[];
};

export type VoiceoverManifest = {
  compositionId: string;
  lines: Array<{
    id: string;
    kind: LineKind;
    audioFile: string;
    durationInSeconds: number;
  }>;
};
