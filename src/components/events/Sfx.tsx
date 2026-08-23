import React from 'react';
import {staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {SFX_VOLUME} from '../../lib/constants';
import type {ResolvedSfxEvent} from '../../lib/types';
import {EventFrame} from './EventFrame';
import type {EventViewProps} from './types';

export const Sfx: React.FC<EventViewProps<ResolvedSfxEvent>> = ({
  event,
  from,
  durationInFrames,
}) => {
  return (
    <EventFrame
      eventId={event.id}
      from={from}
      durationInFrames={durationInFrames}
    >
      <Audio src={staticFile(event.props.file)} volume={SFX_VOLUME} />
    </EventFrame>
  );
};
