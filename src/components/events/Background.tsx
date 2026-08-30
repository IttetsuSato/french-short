import React from 'react';
import {BackgroundImage} from '../BackgroundImage';
import type {ResolvedBackgroundEvent} from '../../lib/types';
import {EventFrame} from './EventFrame';
import type {EventViewProps} from './types';

export const Background: React.FC<EventViewProps<ResolvedBackgroundEvent>> = ({
  event,
  from,
  durationInFrames,
}) => {
  return (
    <EventFrame
      eventId={event.id}
      from={from}
      durationInFrames={durationInFrames}
      layout="none"
    >
      <BackgroundImage src={event.props.file} />
    </EventFrame>
  );
};
