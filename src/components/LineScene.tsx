import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {CharacterPanel} from './CharacterPanel';
import {Subtitle} from './Subtitle';
import type {ScriptLine} from '../lib/types';

type LineSceneProps = {
  line: ScriptLine;
  activeSpeakers: ScriptLine['speaker'][];
  audioFile?: string;
};

export const LineScene: React.FC<LineSceneProps> = ({
  line,
  activeSpeakers,
  audioFile,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {activeSpeakers.map((speaker) => (
        <CharacterPanel
          key={speaker}
          speaker={speaker}
          isActive={speaker === line.speaker}
        />
      ))}
      <Subtitle line={line} />
      {audioFile ? <Audio src={staticFile(`voiceover/${audioFile}`)} /> : null}
    </AbsoluteFill>
  );
};

type TimedLineProps = {
  line: ScriptLine;
  activeSpeakers: ScriptLine['speaker'][];
  audioFile?: string;
  from: number;
  durationInFrames: number;
};

export const TimedLine: React.FC<TimedLineProps> = ({
  line,
  activeSpeakers,
  audioFile,
  from,
  durationInFrames,
}) => {
  return (
    <Sequence from={from} durationInFrames={durationInFrames} name={line.id}>
      <LineScene
        line={line}
        activeSpeakers={activeSpeakers}
        audioFile={audioFile}
      />
    </Sequence>
  );
};
