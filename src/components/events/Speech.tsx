import React from 'react';
import {staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import type {ResolvedSpeechEvent} from '../../lib/types';
import {EventFrame} from './EventFrame';
import type {EventViewProps} from './types';

export const Speech: React.FC<EventViewProps<ResolvedSpeechEvent>> = ({
  event,
  from,
  durationInFrames,
}) => {
  if (!event.props.audioFile) {
    return null;
  }

  return (
    <EventFrame
      eventId={event.id}
      from={from}
      durationInFrames={durationInFrames}
      layout="none"
    >
      <Audio src={staticFile(`voiceover/${event.props.audioFile}`)} />
    </EventFrame>
  );
};
