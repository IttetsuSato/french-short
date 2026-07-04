import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {CharacterPanel} from './CharacterPanel';
import {Subtitle} from './Subtitle';
import {SFX_VOLUME} from '../lib/constants';
import type {ScriptLine, SpeakerId} from '../lib/types';

type LineSceneProps = {
  line: ScriptLine;
  activeSpeakers: SpeakerId[];
  voiceoverFile?: string;
};

export const LineScene: React.FC<LineSceneProps> = ({
  line,
  activeSpeakers,
  voiceoverFile,
}) => {
  if (line.kind === 'sfx' && line.sfxFile) {
    return (
      <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
        {activeSpeakers.map((speaker) => (
          <CharacterPanel
            key={speaker}
            speaker={speaker}
            isActive={false}
          />
        ))}
        <Audio src={staticFile(line.sfxFile)} volume={SFX_VOLUME} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      {activeSpeakers.map((speaker) => (
        <CharacterPanel
          key={speaker}
          speaker={speaker}
          isActive={speaker === line.speaker}
        />
      ))}
      {line.kind === 'dialogue' ? <Subtitle line={line} /> : null}
      {voiceoverFile ? (
        <Audio src={staticFile(`voiceover/${voiceoverFile}`)} />
      ) : null}
    </AbsoluteFill>
  );
};

type TimedLineProps = {
  line: ScriptLine;
  activeSpeakers: SpeakerId[];
  voiceoverFile?: string;
  from: number;
  durationInFrames: number;
};

export const TimedLine: React.FC<TimedLineProps> = ({
  line,
  activeSpeakers,
  voiceoverFile,
  from,
  durationInFrames,
}) => {
  return (
    <Sequence from={from} durationInFrames={durationInFrames} name={line.id}>
      <LineScene
        line={line}
        activeSpeakers={activeSpeakers}
        voiceoverFile={voiceoverFile}
      />
    </Sequence>
  );
};
