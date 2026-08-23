import React from 'react';
import {staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {BGM_VOLUME} from '../../lib/constants';
import type {ResolvedBgmEvent} from '../../lib/types';
import {EventFrame} from './EventFrame';
import type {EventViewProps} from './types';

export const Bgm: React.FC<EventViewProps<ResolvedBgmEvent>> = ({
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
      <Audio src={staticFile(event.props.file)} volume={BGM_VOLUME} />
    </EventFrame>
  );
};
