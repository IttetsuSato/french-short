import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  SUBTITLE_ANCHOR_FONT_SIZE,
  SUBTITLE_ANCHOR_LAYOUT,
  SUBTITLE_FONT_SIZE,
  SUBTITLE_HERO_LAYOUT,
  SUBTITLE_VARIANT_STYLE,
  WIDTH,
} from '../lib/constants';
import type {SubtitleVariant} from '../lib/types';

type SubtitleProps = {
  text: string;
  variant: SubtitleVariant;
};

const HERO_WIDTH = WIDTH - SUBTITLE_HERO_LAYOUT.horizontalMargin * 2;

export const Subtitle: React.FC<SubtitleProps> = ({text, variant}) => {
  const variantStyle = SUBTITLE_VARIANT_STYLE[variant];
  const isAnchor = variant === 'question_anchor';
  const fontSize = isAnchor ? SUBTITLE_ANCHOR_FONT_SIZE : SUBTITLE_FONT_SIZE;

  const boxStyle: React.CSSProperties = isAnchor
    ? {
        position: 'absolute',
        top: SUBTITLE_ANCHOR_LAYOUT.top,
        right: SUBTITLE_ANCHOR_LAYOUT.right,
        width: SUBTITLE_ANCHOR_LAYOUT.width,
        boxSizing: 'border-box',
        textAlign: 'center',
        fontFamily: 'sans-serif',
        fontWeight: 700,
        fontSize,
        color: variantStyle.color,
        backgroundColor: variantStyle.backgroundColor,
        lineHeight: 1.3,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        padding: `${SUBTITLE_ANCHOR_LAYOUT.paddingY}px ${SUBTITLE_ANCHOR_LAYOUT.paddingX}px`,
        borderRadius: SUBTITLE_ANCHOR_LAYOUT.borderRadius,
      }
    : {
        position: 'absolute',
        bottom: SUBTITLE_HERO_LAYOUT.bottom,
        left: SUBTITLE_HERO_LAYOUT.horizontalMargin,
        width: HERO_WIDTH,
        boxSizing: 'border-box',
        textAlign: 'center',
        fontFamily: 'sans-serif',
        fontWeight: 700,
        fontSize,
        color: variantStyle.color,
        backgroundColor: variantStyle.backgroundColor,
        lineHeight: 1.3,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        padding: `${SUBTITLE_HERO_LAYOUT.paddingY}px ${SUBTITLE_HERO_LAYOUT.paddingX}px`,
        borderRadius: SUBTITLE_HERO_LAYOUT.borderRadius,
      };

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        zIndex: isAnchor ? 5 : 10,
      }}
    >
      <div style={boxStyle}>{text}</div>
    </AbsoluteFill>
  );
};
