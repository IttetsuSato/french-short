import React from 'react';
import {
  CharacterFace,
  type CharacterFaceProps,
} from './characterFace/CharacterFace';
import {
  createEmptyFaceSlots,
  facePart,
  type CharacterFaceConfig,
  type ExpressionId,
} from './characterFace/face-types';

const part = facePart;

const parts: CharacterFaceConfig['parts'] = {
  [part('base', '人形')]: 'parts/base/人形.png',
  [part('base', '基礎')]: 'parts/base/基礎.png',
  [part('face', 'ほっぺ')]: 'parts/face/ほっぺ.png',
  [part('face', '赤らめ')]: 'parts/face/赤らめ.png',
  [part('face', '青ざめ')]: 'parts/face/青ざめ.png',
  [part('face', '真っ赤')]: 'parts/face/真っ赤.png',
  [part('face', '線画')]: 'parts/face/線画.png',
  [part('mouth', '普通口')]: 'parts/mouth/普通口.png',
  [part('mouth', 'にこ')]: 'parts/mouth/にこ.png',
  [part('mouth', '真一文字')]: 'parts/mouth/真一文字.png',
  [part('mouth', '口小')]: 'parts/mouth/口小.png',
  [part('mouth', '口大')]: 'parts/mouth/口大.png',
  [part('mouth', '△')]: 'parts/mouth/△.png',
  [part('mouth', 'あー！')]: 'parts/mouth/あー！.png',
  [part('mouth', 'むい')]: 'parts/mouth/むい.png',
  [part('eyes', '普通目')]: 'parts/eyes/普通目.png',
  [part('eyes', 'ジト目')]: 'parts/eyes/ジト目.png',
  [part('eyes', 'にこっ')]: 'parts/eyes/にこっ.png',
  [part('eyes', '閉じ')]: 'parts/eyes/閉じ.png',
  [part('eyes', 'ビックリ')]: 'parts/eyes/ビックリ.png',
  [part('eyes', '怒り')]: 'parts/eyes/怒り.png',
  [part('eyes', 'ニヤ目')]: 'parts/eyes/ニヤ目.png',
  [part('brows', '普通眉')]: 'parts/brows/普通眉.png',
  [part('brows', 'つり眉')]: 'parts/brows/つり眉.png',
  [part('brows', 'さがり眉')]: 'parts/brows/さがり眉.png',
  [part('extras', '怒り')]: 'parts/extras/怒り.png',
  [part('extras', '汗1')]: 'parts/extras/汗1.png',
  [part('extras', '涙')]: 'parts/extras/涙.png',
  [part('extras', '目キラ')]: 'parts/extras/目キラ.png',
};

const expressions: Record<
  ExpressionId,
  CharacterFaceConfig['expressions'][ExpressionId]
> = {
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
  // 全身 PSD に「たれ目」が無いためジト目＋さがり眉で代用
  sad: {
    eyes: part('eyes', 'ジト目'),
    brows: part('brows', 'さがり眉'),
    mouth: part('mouth', 'むい'),
    extras: [part('extras', '涙')],
    lipSyncEnabled: false,
  },
  smug: {
    eyes: part('eyes', 'ニヤ目'),
    mouth: part('mouth', 'にこ'),
  },
};

const aliceFullConfig: CharacterFaceConfig = {
  assetRoot: 'assets/characters/alice-full',
  width: 1000,
  height: 1000,
  parts,
  baseSlots: {
    ...createEmptyFaceSlots(),
    base: [part('base', '基礎')],
    cheek: part('face', 'ほっぺ'),
    line: part('face', '線画'),
    eyes: part('eyes', '普通目'),
    brows: part('brows', '普通眉'),
    mouth: part('mouth', '普通口'),
    doll: part('base', '人形'),
  },
  defaultExpression: 'default',
  expressions,
  lipSync: {
    closed: part('mouth', '真一文字'),
    open: part('mouth', '口小'),
    intervalFrames: 3,
  },
};

export type AliceFullProps = Omit<CharacterFaceProps, 'config'>;

/** アリスの全身立ち絵（表情・口パク対応） */
export const AliceFull: React.FC<AliceFullProps> = (props) => {
  return (
    <CharacterFace displayWidth={400} {...props} config={aliceFullConfig} />
  );
};
