import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SAFE_AREA, SUBTITLE_STYLE} from '../lib/constants';
import type {ScriptLine} from '../lib/types';

type SubtitleProps = {
  line: ScriptLine;
};

export const Subtitle: React.FC<SubtitleProps> = ({line}) => {
  const style =
    line.language === 'fr' ? SUBTITLE_STYLE.french : SUBTITLE_STYLE.japanese;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingLeft: SAFE_AREA.horizontal,
        paddingRight: SAFE_AREA.horizontal,
        paddingBottom: SAFE_AREA.bottom + 120,
      }}
    >
      <div
        style={{
          width: '100%',
          textAlign: 'center',
          fontFamily: 'sans-serif',
          fontWeight: 700,
          fontSize: style.fontSize,
          color: style.color,
          lineHeight: 1.35,
          textShadow: '0 4px 16px rgba(0, 0, 0, 0.75)',
          whiteSpace: 'pre-wrap',
        }}
      >
        {line.text}
      </div>
    </AbsoluteFill>
  );
};
