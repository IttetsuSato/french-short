import React from 'react';
import {SAFE_AREA} from '../../lib/constants';
import type {CharacterSpeakerId} from '../../lib/types';
import type {ExpressionId} from '../character/characterFace/face-types';
import {AliceFull} from '../character/AliceFull';
import {PatchouliFull} from '../character/PatchouliFull';

const DISPLAY_WIDTH = 800;
const CENTER_FROM_EDGE = 240;

const ALICE_STYLE: React.CSSProperties = {
  position: 'absolute',
  left: CENTER_FROM_EDGE,
  bottom: SAFE_AREA.bottom - 240,
  transform: 'translate(-50%, 0) scaleX(-1)',
};

const PATCHOULI_STYLE: React.CSSProperties = {
  position: 'absolute',
  right: CENTER_FROM_EDGE,
  bottom: SAFE_AREA.bottom - 240,
  transform: 'translate(50%, 0)',
};

type CharacterStageProps = {
  activeSpeakers: CharacterSpeakerId[];
  activeSpeaker?: CharacterSpeakerId;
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
          displayWidth={DISPLAY_WIDTH}
          speaking={activeSpeaker === 'alice'}
          expression={activeSpeaker === 'alice' ? expression : undefined}
        />
      ) : null}
      {activeSpeakers.includes('patchouli') ? (
        <PatchouliFull
          style={PATCHOULI_STYLE}
          displayWidth={DISPLAY_WIDTH}
          speaking={activeSpeaker === 'patchouli'}
          expression={activeSpeaker === 'patchouli' ? expression : undefined}
        />
      ) : null}
    </>
  );
};
