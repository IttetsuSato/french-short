import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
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

const BOX_WIDTH = WIDTH - SUBTITLE_HERO_LAYOUT.horizontalMargin * 2;

export const Subtitle: React.FC<SubtitleProps> = ({text, variant}) => {
  const variantStyle = SUBTITLE_VARIANT_STYLE[variant];
  const isAnchor = variant === 'question_anchor';
  const layout = isAnchor ? SUBTITLE_ANCHOR_LAYOUT : SUBTITLE_HERO_LAYOUT;

  const boxStyle: React.CSSProperties = {
    position: 'absolute',
    ...(isAnchor
      ? {top: SUBTITLE_ANCHOR_LAYOUT.top}
      : {bottom: SUBTITLE_HERO_LAYOUT.bottom}),
    left: layout.horizontalMargin,
    width: BOX_WIDTH,
    boxSizing: 'border-box',
    textAlign: 'center',
    fontFamily: 'sans-serif',
    fontWeight: 700,
    fontSize: SUBTITLE_FONT_SIZE,
    color: variantStyle.color,
    backgroundColor: variantStyle.backgroundColor,
    lineHeight: 1.3,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    padding: `${layout.paddingY}px ${layout.paddingX}px`,
    borderRadius: layout.borderRadius,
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
