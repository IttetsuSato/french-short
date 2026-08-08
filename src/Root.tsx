import './index.css';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {FrenchShort, secondsToFramesAtFps} from './compositions/FrenchShort';
import {sampleScript} from './data/sample-script';
import {speechAudioFiles} from './data/voiceover-manifest';
import {
  DEFAULT_SPEECH_DURATION_SECONDS,
  FPS,
  HEIGHT,
  WIDTH,
} from './lib/constants';
import {
  getTimelineDurationSeconds,
  resolveTimeline,
} from './lib/resolve-timeline';
import type {FrenchShortProps, ResolvedEvent} from './lib/types';

const buildDefaultProps = (): FrenchShortProps => {
  const events = resolveTimeline(sampleScript, {}, {}, speechAudioFiles);
  const durationInSeconds = getTimelineDurationSeconds(events);

  return {
    events,
    durationInFrames: secondsToFramesAtFps(durationInSeconds),
    showSafeAreaGuide: true,
  };
};

const getAudioDuration = async (
  publicPath: string,
  fallbackSeconds: number,
): Promise<number> => {
  try {
    const durationInSeconds = await getAudioDurationInSeconds(
      staticFile(publicPath),
    );

    return Math.max(durationInSeconds, 0.1);
  } catch {
    return fallbackSeconds;
  }
};

const resolveEventsWithAudio = async (
  events: ResolvedEvent[],
): Promise<ResolvedEvent[]> => {
  const speechDurations: Record<string, number> = {};
  const sfxDurations: Record<string, number> = {};

  for (const event of events) {
    if (event.type === 'speech') {
      if (event.audioFile) {
        speechDurations[event.id] = await getAudioDuration(
          `voiceover/${event.audioFile}`,
          event.durationSeconds,
        );
      } else {
        speechDurations[event.id] = DEFAULT_SPEECH_DURATION_SECONDS;
      }

      continue;
    }

    if (event.type === 'sfx') {
      sfxDurations[event.id] = await getAudioDuration(
        event.file,
        event.durationSeconds,
      );
    }
  }

  return resolveTimeline(
    sampleScript,
    speechDurations,
    sfxDurations,
    speechAudioFiles,
  );
};

export const defaultFrenchShortProps = buildDefaultProps();

const calculateMetadata: CalculateMetadataFunction<FrenchShortProps> = async ({
  props,
}) => {
  const events = await resolveEventsWithAudio(props.events);
  const durationInSeconds = getTimelineDurationSeconds(events);

  return {
    durationInFrames: secondsToFramesAtFps(durationInSeconds),
    props: {
      ...props,
      events,
      durationInFrames: secondsToFramesAtFps(durationInSeconds),
    },
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FrenchShort"
        component={FrenchShort}
        durationInFrames={defaultFrenchShortProps.durationInFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={defaultFrenchShortProps}
        calculateMetadata={calculateMetadata}
      />
    </>
  );
};
