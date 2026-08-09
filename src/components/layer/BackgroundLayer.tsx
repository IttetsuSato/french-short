import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  BackgroundImage,
  DEFAULT_BACKGROUND_SRC,
} from '../BackgroundImage';

type BackgroundLayerProps = {
  /** public/ 以下の相対パス */
  backgroundSrc?: string;
};

export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({
  backgroundSrc = DEFAULT_BACKGROUND_SRC,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <BackgroundImage src={backgroundSrc} />
    </AbsoluteFill>
  );
};
