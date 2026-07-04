import type {SpeakerId} from './types';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** 音声未生成時のプレビュー用デフォルト尺（3秒） */
export const DEFAULT_LINE_DURATION_FRAMES = FPS * 3;

export const SPEAKER_LABELS: Record<string, SpeakerId> = {
  アリス: 'alice',
  パチュリー: 'patchouli',
};

export const SFX_LABEL = 'SE';

/** TSV の SE 行テキスト → public/ 以下の音声ファイル */
export const SFX_FILES: Record<string, string> = {
  テッテレー: 'sfx/announcement.mp3',
  ピロリーン: 'sfx/right.mp3',
  ドカーン: 'sfx/bomb2.mp3',
};

export const SFX_VOLUME = 0.85;

/** sfx 行のプレビュー用デフォルト尺（1秒） */
export const DEFAULT_SFX_DURATION_FRAMES = FPS * 1;

/** .env の環境変数名（話者ごとの ElevenLabs Voice ID） */
export const SPEAKER_VOICE_ENV: Record<SpeakerId, string> = {
  alice: 'ELEVENLABS_VOICE_ID_ALICE',
  patchouli: 'ELEVENLABS_VOICE_ID_PATCHOULI',
};

export const ELEVENLABS_MODEL_ID = 'eleven_multilingual_v2';

export const SPEAKER_DISPLAY: Record<
  SpeakerId,
  {name: string; side: 'left' | 'right'; color: string}
> = {
  alice: {
    name: 'アリス',
    side: 'left',
    color: '#2563eb',
  },
  patchouli: {
    name: 'パチュリー',
    side: 'right',
    color: '#9333ea',
  },
};

export const SAFE_AREA = {
  top: 100,
  bottom: 100,
  horizontal: 80,
};

export const SUBTITLE_STYLE = {
  french: {
    fontSize: 56,
    color: '#ffffff',
  },
  japanese: {
    fontSize: 44,
    color: '#e2e8f0',
  },
};
