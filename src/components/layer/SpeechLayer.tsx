import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import type {ResolvedSpeechEvent, SpeakerId} from '../../lib/types';
import {CharacterStage} from './CharacterStage';

type SpeechLayerProps = {
  event: ResolvedSpeechEvent;
  activeSpeakers: SpeakerId[];
  from: number;
  durationInFrames: number;
};

export const SpeechLayer: React.FC<SpeechLayerProps> = ({
  event,
  activeSpeakers,
  from,
  durationInFrames,
}) => {
  return (
    <Sequence
      from={from}
      durationInFrames={durationInFrames}
      name={event.id}
    >
      <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
        <CharacterStage
          activeSpeakers={activeSpeakers}
          activeSpeaker={event.speaker}
          expression={event.expression}
        />
        {event.audioFile ? (
          <Audio src={staticFile(`voiceover/${event.audioFile}`)} />
        ) : null}
      </AbsoluteFill>
    </Sequence>
  );
};
