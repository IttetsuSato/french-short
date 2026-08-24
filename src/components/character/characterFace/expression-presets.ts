import type {ExpressionId, ExpressionPreset} from './face-types';
import {facePart} from './face-types';

const part = facePart;

export type BuildExpressionsOptions = {
  /** 全身など「たれ目」が無い場合に差し替え（例: ジト目） */
  sadEyes?: string;
};

/**
 * 全キャラ共通の表情プリセット（目・口・眉・ほっぺ・extras 込み）。
 *
 * パーツの載せ方:
 * - overlay: extras に汗・涙・マーク・目キラなどを重ねる
 * - eye replace: eyes に目相当パーツ（例: 目ハート）を入れ、通常目は載せない
 * - face replace: eyes/brows/mouth を null にし、顔一式（げっそり・にっこり・恐ろしい子）を載せる
 */
export const buildExpressions = (
  options: BuildExpressionsOptions = {},
): Record<ExpressionId, ExpressionPreset> => {
  const sadEyes = options.sadEyes ?? part('eyes', 'たれ目');

  return {
    default: {},
    jito: {
      eyes: part('eyes', 'ジト目'),
      mouth: part('mouth', '△'),
    },
    smile: {
      eyes: part('eyes', 'にこっ'),
      mouth: part('mouth', 'にこ'),
    },
    angry: {
      eyes: part('eyes', '怒り'),
      brows: part('brows', 'つり眉'),
      mouth: part('mouth', '真一文字'),
      extras: [part('extras', '怒り')],
      lipSyncEnabled: false,
    },
    surprised: {
      eyes: part('eyes', 'ビックリ'),
      mouth: part('mouth', '口大'),
      extras: [part('extras', '汗1')],
    },
    sad: {
      eyes: sadEyes,
      brows: part('brows', 'さがり眉'),
      mouth: part('mouth', 'むい'),
      extras: [part('extras', '涙')],
      lipSyncEnabled: false,
    },
    smug: {
      eyes: part('eyes', 'ニヤ目'),
      mouth: part('mouth', 'にこ'),
    },
    blush: {
      eyes: part('eyes', 'にこっ'),
      mouth: part('mouth', 'にこ'),
      cheek: part('face', '赤らめ'),
    },
    pale: {
      eyes: part('eyes', 'ジト目'),
      mouth: part('mouth', '△'),
      cheek: part('face', '青ざめ'),
    },
    red: {
      eyes: part('eyes', '閉じ'),
      mouth: part('mouth', 'むい'),
      cheek: part('face', '真っ赤'),
      extras: [part('extras', '汗1')],
      lipSyncEnabled: false,
    },
    // 目キラ / 目ハートは目そのものなので extras ではなく eyes に置く
    sparkle: {
      // 目キラはハイライトのみ。開いた目の上に重ねる
      eyes: part('eyes', '普通目'),
      mouth: part('mouth', 'にこ'),
      extras: [part('extras', '目キラ')],
    },
    heart: {
      eyes: part('extras', '目ハート'),
      mouth: part('mouth', 'にこ'),
      cheek: part('face', '赤らめ'),
    },
    nervous: {
      eyes: part('eyes', 'ジト目'),
      mouth: part('mouth', '△'),
      cheek: part('face', '青ざめ'),
      extras: [part('extras', '汗1')],
    },
    smug_tear: {
      eyes: part('eyes', 'ニヤ目'),
      mouth: part('mouth', 'にこ'),
      extras: [part('extras', 'ニヤ目涙')],
    },
    gaunt: {
      // げっそりは顔パーツ一式の代わり
      eyes: part('extras', 'げっそり'),
      brows: null,
      mouth: null,
      cheek: part('face', '青ざめ'),
      lipSyncEnabled: false,
    },
    // にっこりパーツ自体が閉じ目＋口なので差し替え（重ねない）
    nikkori: {
      eyes: part('extras', 'にっこり'),
      brows: null,
      mouth: null,
      lipSyncEnabled: false,
    },
    dark: {
      eyes: part('eyes', 'ジト目'),
      mouth: part('mouth', '真一文字'),
      extras: [part('extras', '暗黒')],
      lipSyncEnabled: false,
    },
    bump: {
      eyes: part('eyes', '怒り'),
      brows: part('brows', 'つり眉'),
      mouth: part('mouth', 'むい'),
      extras: [part('extras', 'たんこぶ'), part('extras', '汗1')],
      lipSyncEnabled: false,
    },
    osoroshii: {
      // 恐ろしい子…！は顔パーツ一式の代わり
      eyes: null,
      brows: null,
      mouth: null,
      extras: [
        part('extras', '恐ろしい子…！(影)'),
        part('extras', '恐ろしい子…！'),
      ],
      lipSyncEnabled: false,
    },
  };
};
