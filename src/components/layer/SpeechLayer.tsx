import React from 'react';
import {Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import type {ResolvedSpeechEvent} from '../../lib/types';

type SpeechLayerProps = {
  event: ResolvedSpeechEvent;
  from: number;
  durationInFrames: number;
};

export const SpeechLayer: React.FC<SpeechLayerProps> = ({
  event,
  from,
  durationInFrames,
}) => {
  if (!event.props.audioFile) {
    return null;
  }

  return (
    <Sequence
      from={from}
      durationInFrames={durationInFrames}
      name={event.id}
      layout="none"
    >
      <Audio src={staticFile(`voiceover/${event.props.audioFile}`)} />
    </Sequence>
  );
};
