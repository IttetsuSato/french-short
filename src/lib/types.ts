export type SpeakerId = 'alice' | 'patchouli';

export type ScriptLine = {
  id: string;
  speaker: SpeakerId;
  speakerLabel: string;
  text: string;
  language: 'fr' | 'ja';
};

export type FrenchShortProps = {
  lines: ScriptLine[];
  /** 各セリフの表示フレーム数（音声生成後は calculateMetadata で上書き） */
  lineDurationsInFrames: number[];
  /** public/voiceover 以下の音声ファイル名（例: line-001.mp3） */
  audioFiles: string[];
};

export type VoiceoverManifest = {
  compositionId: string;
  lines: Array<{
    id: string;
    audioFile: string;
    durationInSeconds: number;
  }>;
};
