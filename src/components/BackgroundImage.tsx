import React from 'react';
import {Img, staticFile} from 'remotion';
import {HEIGHT, SAFE_AREA, WIDTH} from '../lib/constants';

/** public/ 以下のデフォルト背景（相対パス） */
export const DEFAULT_BACKGROUND_SRC = 'assets/bg/35061635_m.jpg';

const SAFE_AREA_HEIGHT = HEIGHT - SAFE_AREA.top - SAFE_AREA.bottom;

type BackgroundImageProps = {
  /** public/ 以下の相対パス */
  src?: string;
};

/** セーフエリアの高さいっぱいに収め、横方向はカバーして表示する */
export const BackgroundImage: React.FC<BackgroundImageProps> = ({
  src = DEFAULT_BACKGROUND_SRC,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: SAFE_AREA.top,
        left: 0,
        width: WIDTH,
        height: SAFE_AREA_HEIGHT,
        overflow: 'hidden',
      }}
    >
      <Img
        name="Background"
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
        }}
      />
    </div>
  );
};
