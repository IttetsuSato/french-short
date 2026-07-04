import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {CharacterPanel} from '../components/CharacterPanel';
import {Subtitle} from '../components/Subtitle';
import {
  BGM_VOLUME,
  FPS,
  SFX_VOLUME,
} from '../lib/constants';
import type {
  FrenchShortProps,
  ResolvedBgmEvent,
  ResolvedEvent,
  ResolvedSfxEvent,
  ResolvedSpeechEvent,
  SpeakerId,
} from '../lib/types';

const secondsToFrames = (seconds: number, fps: number): number =>
  Math.max(Math.ceil(seconds * fps), 1);

type SpeechLayerProps = {
  event: ResolvedSpeechEvent;
  activeSpeakers: SpeakerId[];
  from: number;
  durationInFrames: number;
};

const SpeechLayer: React.FC<SpeechLayerProps> = ({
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
        {activeSpeakers.map((speaker) => (
          <CharacterPanel
            key={speaker}
            speaker={speaker}
            isActive={speaker === event.speaker}
          />
        ))}
        <Subtitle text={event.text} language={event.language} />
        {event.audioFile ? (
          <Audio src={staticFile(`voiceover/${event.audioFile}`)} />
        ) : null}
      </AbsoluteFill>
    </Sequence>
  );
};

type SfxLayerProps = {
  event: ResolvedSfxEvent;
  from: number;
  durationInFrames: number;
};

const SfxLayer: React.FC<SfxLayerProps> = ({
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
      <Audio src={staticFile(event.file)} volume={SFX_VOLUME} />
    </Sequence>
  );
};

type BgmLayerProps = {
  event: ResolvedBgmEvent;
  from: number;
  durationInFrames: number;
};

const BgmLayer: React.FC<BgmLayerProps> = ({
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
      <Audio src={staticFile(event.file)} volume={BGM_VOLUME} />
    </Sequence>
  );
};

const Background: React.FC<{activeSpeakers: SpeakerId[]}> = ({
  activeSpeakers,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {activeSpeakers.map((speaker) => (
        <CharacterPanel
          key={speaker}
          speaker={speaker}
          isActive={false}
        />
      ))}
    </AbsoluteFill>
  );
};

export const FrenchShort: React.FC<FrenchShortProps> = ({
  events,
  durationInFrames,
}) => {
  const {fps} = useVideoConfig();

  const activeSpeakers = React.useMemo(() => {
    const speakers = new Set<SpeakerId>();

    for (const event of events) {
      if (event.type === 'speech') {
        speakers.add(event.speaker);
      }
    }

    return [...speakers];
  }, [events]);

  const renderEvent = (event: ResolvedEvent) => {
    const from = secondsToFrames(event.startSeconds, fps);

    if (event.type === 'speech') {
      return (
        <SpeechLayer
          key={event.id}
          event={event}
          activeSpeakers={activeSpeakers}
          from={from}
          durationInFrames={secondsToFrames(event.durationSeconds, fps)}
        />
      );
    }

    if (event.type === 'sfx') {
      return (
        <SfxLayer
          key={event.id}
          event={event}
          from={from}
          durationInFrames={secondsToFrames(event.durationSeconds, fps)}
        />
      );
    }

    return (
      <BgmLayer
        key={event.id}
        event={event}
        from={from}
        durationInFrames={Math.max(durationInFrames - from, 1)}
      />
    );
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <Background activeSpeakers={activeSpeakers} />
      {events.map(renderEvent)}
    </AbsoluteFill>
  );
};

export const secondsToFramesAtFps = (seconds: number): number =>
  secondsToFrames(seconds, FPS);
