import React from 'react';
import {SAFE_AREA} from '../../lib/constants';
import type {SpeakerId} from '../../lib/types';
import {Alice} from '../character/Alice';
import {Patchouli} from '../character/Patchouli';
import type {ExpressionId} from '../character/characterFace/face-types';

const ALICE_STYLE: React.CSSProperties = {
  position: 'absolute',
  left: 24,
  bottom: SAFE_AREA.bottom,
};

const PATCHOULI_STYLE: React.CSSProperties = {
  position: 'absolute',
  right: 24,
  bottom: SAFE_AREA.bottom,
};

type CharacterStageProps = {
  activeSpeakers: SpeakerId[];
  activeSpeaker?: SpeakerId;
  expression?: ExpressionId;
};

export const CharacterStage: React.FC<CharacterStageProps> = ({
  activeSpeakers,
  activeSpeaker,
  expression,
}) => {
  return (
    <>
      {activeSpeakers.includes('alice') ? (
        <Alice
          style={ALICE_STYLE}
          flip
          speaking={activeSpeaker === 'alice'}
          expression={activeSpeaker === 'alice' ? expression : undefined}
        />
      ) : null}
      {activeSpeakers.includes('patchouli') ? (
        <Patchouli
          style={PATCHOULI_STYLE}
          speaking={activeSpeaker === 'patchouli'}
          expression={activeSpeaker === 'patchouli' ? expression : undefined}
        />
      ) : null}
    </>
  );
};
