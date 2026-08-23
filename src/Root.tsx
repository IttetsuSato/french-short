import './index.css';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {FrenchShort, secondsToFramesAtFps} from './compositions/FrenchShort';
import {
  DEFAULT_SPEECH_DURATION_SECONDS,
  FPS,
  HEIGHT,
  WIDTH,
} from './lib/constants';
import {loadManifestRun, normalizeManifestId} from './lib/load-manifest';
import {
  getTimelineDurationSeconds,
  resolveTimeline,
} from './lib/resolve-timeline';
import type {
  FrenchShortProps,
  ResolvedEvent,
  VideoScript,
} from './lib/types';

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
  script: VideoScript,
  events: ResolvedEvent[],
  speechAudioFiles: Record<string, string>,
): Promise<ResolvedEvent[]> => {
  const speechDurations: Record<string, number> = {};
  const sfxDurations: Record<string, number> = {};

  for (const event of events) {
    if (event.component === 'Speech') {
      if (event.props.audioFile) {
        speechDurations[event.id] = await getAudioDuration(
          `voiceover/${event.props.audioFile}`,
          event.durationSeconds,
        );
      } else {
        speechDurations[event.id] = DEFAULT_SPEECH_DURATION_SECONDS;
      }

      continue;
    }

    if (event.component === 'Sfx') {
      sfxDurations[event.id] = await getAudioDuration(
        event.props.file,
        event.durationSeconds,
      );
    }
  }

  return resolveTimeline(
    script,
    speechDurations,
    sfxDurations,
    speechAudioFiles,
  );
};

export const defaultFrenchShortProps: FrenchShortProps = {
  events: [],
  durationInFrames: secondsToFramesAtFps(DEFAULT_SPEECH_DURATION_SECONDS),
  enableBgm: true,
  showSafeAreaGuide: false,
};

const calculateMetadata: CalculateMetadataFunction<FrenchShortProps> = async ({
  props,
}) => {
  if (!props.manifest || !props.manifestId) {
    throw new Error(
      'Manifest props missing. Use npm run dev / npm run render with --manifest=<id>.',
    );
  }

  const manifestId = normalizeManifestId(props.manifestId);
  const {script, speechAudioFiles} = loadManifestRun({
    manifestId,
    manifest: props.manifest,
  });
  const initialEvents = resolveTimeline(script, {}, {}, speechAudioFiles);
  const events = await resolveEventsWithAudio(
    script,
    initialEvents,
    speechAudioFiles,
  );
  const durationInSeconds = getTimelineDurationSeconds(events);
  const durationInFrames = secondsToFramesAtFps(durationInSeconds);

  return {
    durationInFrames,
    props: {
      ...props,
      manifestId,
      events,
      durationInFrames,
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
