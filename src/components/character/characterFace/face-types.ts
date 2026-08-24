/** 描画スロット（下から上の順で FACE_DRAW_ORDER に並べる） */
export type FaceSlotKey =
  | 'back'
  | 'base'
  | 'cheek'
  | 'hatShadow'
  | 'line'
  | 'eyes'
  | 'brows'
  | 'mouth'
  | 'extras'
  | 'front'
  | 'doll';

export const FACE_DRAW_ORDER: FaceSlotKey[] = [
  'back',
  'base',
  'cheek',
  'hatShadow',
  'line',
  'eyes',
  'brows',
  'mouth',
  'extras',
  'front',
  'doll',
];

export const facePart = (group: string, name: string): string =>
  `${group}/${name}`;

export type ExpressionId =
  | 'default'
  | 'jito'
  | 'smile'
  | 'angry'
  | 'surprised'
  | 'sad'
  | 'smug'
  | 'blush'
  | 'pale'
  | 'red'
  | 'sparkle'
  | 'heart'
  | 'nervous'
  | 'smug_tear'
  | 'gaunt'
  | 'nikkori'
  | 'dark'
  | 'bump'
  | 'osoroshii';

export const EXPRESSION_IDS = [
  'default',
  'jito',
  'smile',
  'angry',
  'surprised',
  'sad',
  'smug',
  'blush',
  'pale',
  'red',
  'sparkle',
  'heart',
  'nervous',
  'smug_tear',
  'gaunt',
  'nikkori',
  'dark',
  'bump',
  'osoroshii',
] as const satisfies readonly ExpressionId[];

export type FaceSlots = {
  back: string[];
  base: string[];
  cheek: string | null;
  line: string | null;
  hatShadow: string | null;
  eyes: string | null;
  brows: string | null;
  mouth: string | null;
  extras: string[];
  front: string | null;
  doll: string | null;
};

export type ExpressionPreset = Partial<FaceSlots> & {
  /** false のとき speaking でも口を差し替えない */
  lipSyncEnabled?: boolean;
};

export type LipSyncConfig = {
  closed: string;
  open: string;
  /** 開閉トグルの周期（frame） */
  intervalFrames: number;
};

export type CharacterFaceConfig = {
  /** public/ 以下のキャラルート（例: assets/characters/alice） */
  assetRoot: string;
  width: number;
  height: number;
  /** partId -> 相対パス（manifest の file） */
  parts: Record<string, string>;
  baseSlots: FaceSlots;
  defaultExpression: ExpressionId;
  expressions: Record<ExpressionId, ExpressionPreset>;
  lipSync: LipSyncConfig;
};

export type ResolvedFaceLayer = {
  id: string;
  src: string;
};

export const createEmptyFaceSlots = (): FaceSlots => ({
  back: [],
  base: [],
  cheek: null,
  line: null,
  hatShadow: null,
  eyes: null,
  brows: null,
  mouth: null,
  extras: [],
  front: null,
  doll: null,
});
