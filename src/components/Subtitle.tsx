import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SAFE_AREA, SUBTITLE_STYLE} from '../lib/constants';

type SubtitleProps = {
  text: string;
  language: 'fr' | 'ja';
};

export const Subtitle: React.FC<SubtitleProps> = ({text, language}) => {
  const style =
    language === 'fr' ? SUBTITLE_STYLE.french : SUBTITLE_STYLE.japanese;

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
        {text}
      </div>
    </AbsoluteFill>
  );
};
