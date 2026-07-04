import './index.css';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {FrenchShort} from './compositions/FrenchShort';
import {sampleLines} from './data/sample-script';
import {voiceoverAudioFiles} from './data/voiceover-manifest';
import {DEFAULT_SFX_DURATION_FRAMES, FPS, HEIGHT, WIDTH} from './lib/constants';
import {buildDefaultDurations} from './lib/parse-tsv';
import type {FrenchShortProps} from './lib/types';

const defaultLineDurations = buildDefaultDurations(sampleLines);

const resolveAudioFiles = (): string[] => {
  if (voiceoverAudioFiles.length === sampleLines.length) {
    return voiceoverAudioFiles;
  }

  return sampleLines.map(() => '');
};

export const defaultFrenchShortProps: FrenchShortProps = {
  lines: sampleLines,
  lineDurationsInFrames: defaultLineDurations,
  audioFiles: resolveAudioFiles(),
};

const calculateMetadata: CalculateMetadataFunction<FrenchShortProps> = async ({
  props,
}) => {
  const durations = await Promise.all(
    props.lines.map(async (line, index) => {
      if (line.kind === 'sfx' && line.sfxFile) {
        try {
          const durationInSeconds = await getAudioDurationInSeconds(
            staticFile(line.sfxFile),
          );

          return Math.max(Math.ceil(durationInSeconds * FPS), 1);
        } catch {
          return props.lineDurationsInFrames[index] ?? DEFAULT_SFX_DURATION_FRAMES;
        }
      }

      const audioFile = props.audioFiles[index];

      if (!audioFile) {
        return props.lineDurationsInFrames[index] ?? FPS * 3;
      }

      try {
        const durationInSeconds = await getAudioDurationInSeconds(
          staticFile(`voiceover/${audioFile}`),
        );

        return Math.max(Math.ceil(durationInSeconds * FPS), 1);
      } catch {
        return props.lineDurationsInFrames[index] ?? FPS * 3;
      }
    }),
  );

  const durationInFrames = durations.reduce((sum, value) => sum + value, 0);

  return {
    durationInFrames,
    props: {
      ...props,
      lineDurationsInFrames: durations,
    },
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FrenchShort"
        component={FrenchShort}
        durationInFrames={defaultLineDurations.reduce((a, b) => a + b, 0)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={defaultFrenchShortProps}
        calculateMetadata={calculateMetadata}
      />
    </>
  );
};
