import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

/** public/ 以下のデフォルト背景（相対パス） */
export const DEFAULT_BACKGROUND_SRC = 'assets/bg/35061631_m.jpg';

type BackgroundImageProps = {
  /** public/ 以下の相対パス */
  src?: string;
};

/** 画面いっぱいにカバーして表示する */
export const BackgroundImage: React.FC<BackgroundImageProps> = ({
  src = DEFAULT_BACKGROUND_SRC,
}) => {
  return (
    <AbsoluteFill>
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
    </AbsoluteFill>
  );
};
