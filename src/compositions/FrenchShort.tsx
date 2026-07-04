import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {TimedLine} from '../components/LineScene';
import type {FrenchShortProps, SpeakerId} from '../lib/types';

export const FrenchShort: React.FC<FrenchShortProps> = ({
  lines,
  lineDurationsInFrames,
  audioFiles,
}) => {
  const activeSpeakers = useMemo(() => {
    const speakers = new Set<SpeakerId>();

    for (const line of lines) {
      if (line.kind === 'dialogue' && line.speaker) {
        speakers.add(line.speaker);
      }
    }

    return [...speakers];
  }, [lines]);

  let currentFrame = 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {lines.map((line, index) => {
        const durationInFrames = lineDurationsInFrames[index] ?? 90;
        const from = currentFrame;
        currentFrame += durationInFrames;

        return (
          <TimedLine
            key={line.id}
            line={line}
            activeSpeakers={activeSpeakers}
            voiceoverFile={audioFiles[index] || undefined}
            from={from}
            durationInFrames={durationInFrames}
          />
        );
      })}
    </AbsoluteFill>
  );
};
