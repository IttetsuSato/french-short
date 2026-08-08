import type {SpeakerId} from './types';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** 音声未生成時のプレビュー用デフォルト尺 */
export const DEFAULT_SPEECH_DURATION_SECONDS = 3;
export const DEFAULT_SFX_DURATION_SECONDS = 1;

export const SPEAKER_IDS = new Set<SpeakerId>(['alice', 'patchouli']);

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

export const BGM_VOLUME = 0.35;
export const SFX_VOLUME = 0.85;

export const SAFE_AREA = {
  top: 100,
  bottom: 100,
  horizontal: 80,
};

export const SUBTITLE_VARIANT_STYLE = {
  question: {
    backgroundColor: '#ffffff',
    color: '#000000',
  },
  answer: {
    backgroundColor: '#000000',
    color: '#ffffff',
  },
} as const;

export const SUBTITLE_FONT_SIZE = {
  french: 56,
  japanese: 44,
} as const;

/** 台本で参照できる音声アセット（public/ 以下の相対パス） */
export const AUDIO_ASSETS = {
  sfx: {
    announcement: 'sfx/announcement.mp3',
    right: 'sfx/right.mp3',
    bomb: 'sfx/bomb2.mp3',
  },
  bgm: {
    main: 'bgm/main.mp3',
  },
} as const;
