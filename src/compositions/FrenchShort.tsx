import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {BackgroundLayer} from '../components/layer/BackgroundLayer';
import {BgmLayer} from '../components/layer/BgmLayer';
import {SfxLayer} from '../components/layer/SfxLayer';
import {SpeechLayer} from '../components/layer/SpeechLayer';
import {SubtitleLayer} from '../components/layer/SubtitleLayer';
import {SafeAreaGuide} from '../components/SafeAreaGuide';
import {FPS} from '../lib/constants';
import type {
  FrenchShortProps,
  ResolvedEvent,
  SpeakerId,
} from '../lib/types';

const secondsToFrames = (seconds: number, fps: number): number =>
  Math.max(Math.ceil(seconds * fps), 1);

export const FrenchShort: React.FC<FrenchShortProps> = ({
  events,
  durationInFrames,
  showSafeAreaGuide,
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

    if (event.type === 'subtitle') {
      return (
        <SubtitleLayer
          key={event.id}
          event={event}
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

    if (event.type === 'bgm') {
      return (
        <BgmLayer
          key={event.id}
          event={event}
          from={from}
          durationInFrames={Math.max(durationInFrames - from, 1)}
        />
      );
    }

    return null;
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <BackgroundLayer activeSpeakers={activeSpeakers} />
      {events.map(renderEvent)}
      {showSafeAreaGuide ? <SafeAreaGuide /> : null}
    </AbsoluteFill>
  );
};

export const secondsToFramesAtFps = (seconds: number): number =>
  secondsToFrames(seconds, FPS);
