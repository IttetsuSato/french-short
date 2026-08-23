import React from 'react';
import {Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {SFX_VOLUME} from '../../lib/constants';
import type {ResolvedSfxEvent} from '../../lib/types';

type SfxLayerProps = {
  event: ResolvedSfxEvent;
  from: number;
  durationInFrames: number;
};

export const SfxLayer: React.FC<SfxLayerProps> = ({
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
      <Audio src={staticFile(event.props.file)} volume={SFX_VOLUME} />
    </Sequence>
  );
};
