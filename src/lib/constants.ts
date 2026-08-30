import type {CharacterSpeakerId, SpeakerId} from './types';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** 音声未生成時のプレビュー用デフォルト尺 */
export const DEFAULT_SPEECH_DURATION_SECONDS = 3;
export const DEFAULT_SFX_DURATION_SECONDS = 1;
export const DEFAULT_MOVIE_DURATION_SECONDS = 3;

export const CHARACTER_SPEAKER_IDS = new Set<CharacterSpeakerId>([
  'alice',
  'patchouli',
]);

export const SPEAKER_IDS = new Set<SpeakerId>(['alice', 'patchouli', 'kenji']);

export const isCharacterSpeaker = (
  speaker: SpeakerId,
): speaker is CharacterSpeakerId =>
  CHARACTER_SPEAKER_IDS.has(speaker as CharacterSpeakerId);

export const isNarratorSpeaker = (speaker: SpeakerId): boolean =>
  speaker === 'kenji';

/** .env の環境変数名（話者ごとの ElevenLabs Voice ID） */
export const SPEAKER_VOICE_ENV: Record<SpeakerId, string> = {
  alice: 'ELEVENLABS_VOICE_ID_ALICE',
  patchouli: 'ELEVENLABS_VOICE_ID_PATCHOULI',
  kenji: 'ELEVENLABS_VOICE_ID_KENJI',
};

export const ELEVENLABS_MODEL_ID = 'eleven_v3';

export const SPEAKER_DISPLAY: Record<
  SpeakerId,
  {name: string; side?: 'left' | 'right'; color: string}
> = {
  alice: {
    name: 'アリス',
    side: 'left',
    color: '#eab308',
  },
  patchouli: {
    name: 'パチュリー',
    side: 'right',
    color: '#9333ea',
  },
  kenji: {
    name: 'ナレーター',
    color: '#94a3b8',
  },
};

export const BGM_VOLUME = 0.35;
export const SFX_VOLUME = 0.85;
export const MOVIE_VOLUME = 0.8;

export const SAFE_AREA = {
  top: 300,
  bottom: 480,
  horizontal: 80,
};

export const SUBTITLE_VARIANT_STYLE = {
  primary: {
    backgroundColor: '#000000',
    color: '#ffffff',
  },
  secondary: {
    backgroundColor: '#ffffff',
    color: '#000000',
  },
  tertiary: {
    backgroundColor: 'transparent',
    color: '#ffffff',
  },
} as const;

export const SUBTITLE_HERO_LAYOUT = {
  horizontalMargin: 64,
  bottom: HEIGHT / 2,
  paddingX: 40,
  paddingY: 36,
  borderRadius: 16,
} as const;

export const SUBTITLE_ANCHOR_LAYOUT = {
  horizontalMargin: SUBTITLE_HERO_LAYOUT.horizontalMargin,
  top: SAFE_AREA.top,
  paddingX: SUBTITLE_HERO_LAYOUT.paddingX,
  paddingY: SUBTITLE_HERO_LAYOUT.paddingY,
  borderRadius: SUBTITLE_HERO_LAYOUT.borderRadius,
} as const;

export const SUBTITLE_FONT_SIZE = 68;

/** 台本で参照できる音声アセット（public/ 以下の相対パス。日本語ファイル名可） */
export const AUDIO_ASSETS = {
  sfx: {
    announcement: 'sfx/announcement.mp3',
    right: 'sfx/right.mp3',
    bomb: 'sfx/bomb2.mp3',
    waa: 'sfx/「わぁーーっ♪」.mp3',
    jajaan: 'sfx/ジャジャーン.mp3',
    jan: 'sfx/ジャン！.mp3',
    dondonPafuPafu: 'sfx/ドンドンパフパフ.mp3',
    piko: 'sfx/ピコッ.mp3',
    levelUp: 'sfx/レベルアップ.mp3',
    cheerMedium: 'sfx/中歓声.mp3',
    cheerBig: 'sfx/大歓声.mp3',
    decideButton: 'sfx/決定ボタンを押す3.mp3',
    cheerHuge: 'sfx/特大歓声.mp3',
    maleOhh: 'sfx/男声「オーッ！」.mp3',
    crowdYay: 'sfx/男衆「イエーイ！」.mp3',
    yellowScream: 'sfx/黄色い悲鳴.mp3',
  },
  bgm: {
    parisFrance: 'bgm/andriih-paris-france-music-571620.mp3',
  },
} as const;

/** 台本で参照できる動画アセット（public/ 以下の相対パス。日本語ファイル名可） */
export const MOVIE_ASSETS = {
  explosionPunchline: 'movie/bakuhatsu.mp4',
} as const;

/** 台本で参照できる背景画像（public/ 以下の相対パス） */
export const BACKGROUND_ASSETS = {
  eiffelSunset: 'assets/bg/35061631_m.jpg',
  izakayaSeat: 'assets/bg/izakaya_seat01.png',
} as const;

/** 台本の sfx.file に使えるパス一覧 */
export const SFX_FILE_PATHS = Object.values(AUDIO_ASSETS.sfx);

/** 台本の bgm.file に使えるパス一覧 */
export const BGM_FILE_PATHS = Object.values(AUDIO_ASSETS.bgm);

/** 台本の movie.file に使えるパス一覧 */
export const MOVIE_FILE_PATHS = Object.values(MOVIE_ASSETS);

/** 台本の background.file に使えるパス一覧 */
export const BACKGROUND_FILE_PATHS = Object.values(BACKGROUND_ASSETS);
