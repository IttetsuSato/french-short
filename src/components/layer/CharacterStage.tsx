import React from 'react';
import {SAFE_AREA} from '../../lib/constants';
import type {SpeakerId} from '../../lib/types';
import type {ExpressionId} from '../character/characterFace/face-types';
import {AliceFull} from '../character/characterFull/AliceFull';
import {PatchouliFull} from '../character/characterFull/PatchouliFull';

const ALICE_STYLE: React.CSSProperties = {
  position: 'absolute',
  left: 0,
  bottom: SAFE_AREA.bottom - 40,
};

const PATCHOULI_STYLE: React.CSSProperties = {
  position: 'absolute',
  right: 0,
  bottom: SAFE_AREA.bottom - 40,
};

type CharacterStageProps = {
  activeSpeakers: SpeakerId[];
  activeSpeaker?: SpeakerId;
  expression?: ExpressionId;
};

/** 画面左右に全身立ち絵を配置するステージ */
export const CharacterStage: React.FC<CharacterStageProps> = ({
  activeSpeakers,
  activeSpeaker,
  expression,
}) => {
  return (
    <>
      {activeSpeakers.includes('alice') ? (
        <AliceFull
          style={ALICE_STYLE}
          flip
          speaking={activeSpeaker === 'alice'}
          expression={activeSpeaker === 'alice' ? expression : undefined}
        />
      ) : null}
      {activeSpeakers.includes('patchouli') ? (
        <PatchouliFull
          style={PATCHOULI_STYLE}
          speaking={activeSpeaker === 'patchouli'}
          expression={activeSpeaker === 'patchouli' ? expression : undefined}
        />
      ) : null}
    </>
  );
};
