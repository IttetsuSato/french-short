import React from 'react';
import {Sequence} from 'remotion';
import type {ResolvedSubtitleEvent} from '../../lib/types';
import {Subtitle} from '../Subtitle';

type SubtitleLayerProps = {
  event: ResolvedSubtitleEvent;
  from: number;
  durationInFrames: number;
};

export const SubtitleLayer: React.FC<SubtitleLayerProps> = ({
  event,
  from,
  durationInFrames,
}) => {
  return (
    <Sequence
      from={from}
      durationInFrames={durationInFrames}
      name={event.id}
      layout="none"
    >
      <Subtitle
        text={event.text}
        language={event.language}
        variant={event.variant}
      />
    </Sequence>
  );
};
