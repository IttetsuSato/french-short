import React from 'react';
import type {ResolvedSubtitleEvent} from '../../lib/types';
import {Subtitle as SubtitleView} from '../Subtitle';
import {EventFrame} from './EventFrame';
import type {EventViewProps} from './types';

export const Subtitle: React.FC<EventViewProps<ResolvedSubtitleEvent>> = ({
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
      <SubtitleView
        text={event.props.text}
        position={event.props.position}
        variant={event.props.variant}
      />
    </EventFrame>
  );
};
