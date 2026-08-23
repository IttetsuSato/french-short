import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  getEventDurationInFrames,
  renderEvent,
  secondsToFrames,
} from '../components/events/registry';
import {SafeAreaGuide} from '../components/SafeAreaGuide';
import {Background} from '../components/stage/Background';
import {CharacterStage} from '../components/stage/CharacterStage';
import type {ExpressionId} from '../components/character/characterFace/face-types';
import {FPS} from '../lib/constants';
import type {
  FrenchShortProps,
  ResolvedEvent,
  ResolvedSpeechEvent,
  SpeakerId,
} from '../lib/types';

const findActiveSpeech = (
  events: ResolvedEvent[],
  frame: number,
  fps: number,
): ResolvedSpeechEvent | null => {
  for (const event of events) {
    if (event.component !== 'Speech') {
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
  enableBgm = true,
  showSafeAreaGuide = false,
}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();

  const activeSpeakers = React.useMemo(() => {
    const speakers = new Set<SpeakerId>();

    for (const event of events) {
      if (event.component === 'Speech') {
        speakers.add(event.props.speaker);
      }
    }

    return [...speakers];
  }, [events]);

  const activeSpeech = findActiveSpeech(events, frame, fps);
  const activeSpeaker: SpeakerId | undefined = activeSpeech?.props.speaker;
  const expression: ExpressionId | undefined = activeSpeech?.props.expression;

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <Background />
      <CharacterStage
        activeSpeakers={activeSpeakers}
        activeSpeaker={activeSpeaker}
        expression={expression}
      />
      {events.map((event) => {
        if (event.component === 'Bgm' && !enableBgm) {
          return null;
        }

        const from = secondsToFrames(event.startSeconds, fps);
        return renderEvent(
          event,
          from,
          getEventDurationInFrames(event, from, fps, durationInFrames),
        );
      })}
      {showSafeAreaGuide ? <SafeAreaGuide /> : null}
    </AbsoluteFill>
  );
};

export const secondsToFramesAtFps = (seconds: number): number =>
  secondsToFrames(seconds, FPS);
