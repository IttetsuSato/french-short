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
import {FPS, isCharacterSpeaker, isNarratorSpeaker} from '../lib/constants';
import type {
  CharacterSpeakerId,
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
    const speakers = new Set<CharacterSpeakerId>();

    for (const event of events) {
      if (
        event.component === 'Speech' &&
        isCharacterSpeaker(event.props.speaker)
      ) {
        speakers.add(event.props.speaker);
      }
    }

    return [...speakers];
  }, [events]);

  const activeSpeech = findActiveSpeech(events, frame, fps);
  const activeSpeaker: SpeakerId | undefined = activeSpeech?.props.speaker;
  const hideCharacters = activeSpeaker !== undefined && isNarratorSpeaker(activeSpeaker);
  const characterSpeaker =
    activeSpeaker && isCharacterSpeaker(activeSpeaker)
      ? activeSpeaker
      : undefined;
  const expression: ExpressionId | undefined = characterSpeaker
    ? activeSpeech?.props.expression
    : undefined;

  const hasBackgroundEvent = events.some(
    (event) => event.component === 'Background',
  );

  const renderTimedEvent = (event: ResolvedEvent) => {
    if (event.component === 'Bgm' && !enableBgm) {
      return null;
    }

    const from = secondsToFrames(event.startSeconds, fps);
    return renderEvent(
      event,
      from,
      getEventDurationInFrames(event, from, fps, durationInFrames),
    );
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {hasBackgroundEvent
        ? events
            .filter((event) => event.component === 'Background')
            .map(renderTimedEvent)
        : (
            <Background />
          )}
      {hideCharacters ? null : (
        <CharacterStage
          activeSpeakers={activeSpeakers}
          activeSpeaker={characterSpeaker}
          expression={expression}
        />
      )}
      {events
        .filter((event) => event.component !== 'Background')
        .map(renderTimedEvent)}
      {showSafeAreaGuide ? <SafeAreaGuide /> : null}
    </AbsoluteFill>
  );
};

export const secondsToFramesAtFps = (seconds: number): number =>
  secondsToFrames(seconds, FPS);
