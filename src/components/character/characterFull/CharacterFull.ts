/**
 * 全身立ち絵用の薄いラッパ。
 * レイヤー合成・表情・口パクの実装は characterFace と共通。
 */
export {
  CharacterFace as CharacterFull,
  type CharacterFaceProps as CharacterFullProps,
} from '../characterFace/CharacterFace';
export type {
  CharacterFaceConfig as CharacterFullConfig,
  ExpressionId,
} from '../characterFace/face-types';
export {
  createEmptyFaceSlots,
  facePart,
} from '../characterFace/face-types';
