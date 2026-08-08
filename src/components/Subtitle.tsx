import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  SAFE_AREA,
  SUBTITLE_FONT_SIZE,
  SUBTITLE_VARIANT_STYLE,
} from '../lib/constants';
import type {SubtitleVariant} from '../lib/types';

type SubtitleProps = {
  text: string;
  language: 'fr' | 'ja';
  variant: SubtitleVariant;
};

export const Subtitle: React.FC<SubtitleProps> = ({
  text,
  language,
  variant,
}) => {
  const variantStyle = SUBTITLE_VARIANT_STYLE[variant];
  const fontSize =
    language === 'fr'
      ? SUBTITLE_FONT_SIZE.french
      : SUBTITLE_FONT_SIZE.japanese;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingLeft: SAFE_AREA.horizontal,
        paddingRight: SAFE_AREA.horizontal,
        paddingBottom: SAFE_AREA.bottom + 120,
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      <div
        style={{
          maxWidth: '100%',
          textAlign: 'center',
          fontFamily: 'sans-serif',
          fontWeight: 700,
          fontSize,
          color: variantStyle.color,
          backgroundColor: variantStyle.backgroundColor,
          lineHeight: 1.35,
          whiteSpace: 'pre-wrap',
          padding: '20px 32px',
          borderRadius: 12,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
