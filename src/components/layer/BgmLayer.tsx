import React from 'react';
import {Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {BGM_VOLUME} from '../../lib/constants';
import type {ResolvedBgmEvent} from '../../lib/types';

type BgmLayerProps = {
  event: ResolvedBgmEvent;
  from: number;
  durationInFrames: number;
};

export const BgmLayer: React.FC<BgmLayerProps> = ({
  event,
  from,
  durationInFrames,
}) => {
  return (
    <Sequence
      from={from}
      durationInFrames={durationInFrames}
      name={event.id}
    >
      <Audio src={staticFile(event.props.file)} volume={BGM_VOLUME} />
    </Sequence>
  );
};
