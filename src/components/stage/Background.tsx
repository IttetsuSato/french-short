import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  BackgroundImage,
  DEFAULT_BACKGROUND_SRC,
} from '../BackgroundImage';

type BackgroundProps = {
  /** public/ 以下の相対パス */
  backgroundSrc?: string;
};

export const Background: React.FC<BackgroundProps> = ({
  backgroundSrc = DEFAULT_BACKGROUND_SRC,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <BackgroundImage src={backgroundSrc} />
    </AbsoluteFill>
  );
};
