import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Video} from '@remotion/media';
import {MOVIE_VOLUME} from '../../lib/constants';
import type {ResolvedMovieEvent} from '../../lib/types';
import {EventFrame} from './EventFrame';
import type {EventViewProps} from './types';

export const Movie: React.FC<EventViewProps<ResolvedMovieEvent>> = ({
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
      <AbsoluteFill
        style={{
          zIndex: 30,
          backgroundColor: '#000000',
        }}
      >
        <Video
          src={staticFile(event.props.file)}
          volume={MOVIE_VOLUME}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </AbsoluteFill>
    </EventFrame>
  );
};
