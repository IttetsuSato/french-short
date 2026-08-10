import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {BackgroundLayer} from '../components/layer/BackgroundLayer';
import {BgmLayer} from '../components/layer/BgmLayer';
import {CharacterStage} from '../components/layer/CharacterStage';
import {SfxLayer} from '../components/layer/SfxLayer';
import {SpeechLayer} from '../components/layer/SpeechLayer';
import {SubtitleLayer} from '../components/layer/SubtitleLayer';
import {SafeAreaGuide} from '../components/SafeAreaGuide';
import type {ExpressionId} from '../components/character/characterFace/face-types';
import {FPS} from '../lib/constants';
import {enableBgm, showSafeAreaGuide} from '../lib/editor-config';
import type {
  FrenchShortProps,
  ResolvedEvent,
  ResolvedSpeechEvent,
  SpeakerId,
} from '../lib/types';

const secondsToFrames = (seconds: number, fps: number): number =>
  Math.max(Math.ceil(seconds * fps), 1);

const findActiveSpeech = (
  events: ResolvedEvent[],
  frame: number,
  fps: number,
): ResolvedSpeechEvent | null => {
  for (const event of events) {
    if (event.type !== 'speech') {
      continue;
    }

    const from = secondsToFrames(event.startSeconds, fps);
    const end = from + secondsToFrames(event.durationSeconds, fps);

    if (frame >= from && frame < end) {
      return event;
    }
  }

  return null;
};

export const FrenchShort: React.FC<FrenchShortProps> = ({
  events,
  durationInFrames,
}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();

  const activeSpeakers = React.useMemo(() => {
    const speakers = new Set<SpeakerId>();

    for (const event of events) {
      if (event.type === 'speech') {
        speakers.add(event.speaker);
      }
    }

    return [...speakers];
  }, [events]);

  const activeSpeech = findActiveSpeech(events, frame, fps);
  const activeSpeaker: SpeakerId | undefined = activeSpeech?.speaker;
  const expression: ExpressionId | undefined = activeSpeech?.expression;

  const renderEvent = (event: ResolvedEvent) => {
    const from = secondsToFrames(event.startSeconds, fps);

    if (event.type === 'speech') {
      return (
        <SpeechLayer
          key={event.id}
          event={event}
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
      if (!enableBgm) {
        return null;
      }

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
      <BackgroundLayer />
      <CharacterStage
        activeSpeakers={activeSpeakers}
        activeSpeaker={activeSpeaker}
        expression={expression}
      />
      {events.map(renderEvent)}
      {showSafeAreaGuide ? <SafeAreaGuide /> : null}
    </AbsoluteFill>
  );
};

export const secondsToFramesAtFps = (seconds: number): number =>
  secondsToFrames(seconds, FPS);
