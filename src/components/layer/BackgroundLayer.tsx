import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {SpeakerId} from '../../lib/types';
import {CharacterStage} from './CharacterStage';

type BackgroundLayerProps = {
  activeSpeakers: SpeakerId[];
};

export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({
  activeSpeakers,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <CharacterStage activeSpeakers={activeSpeakers} />
    </AbsoluteFill>
  );
};
