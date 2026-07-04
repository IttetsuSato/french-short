import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SPEAKER_DISPLAY} from '../lib/constants';
import type {SpeakerId} from '../lib/types';

type CharacterPanelProps = {
  speaker: SpeakerId;
  isActive: boolean;
};

export const CharacterPanel: React.FC<CharacterPanelProps> = ({
  speaker,
  isActive,
}) => {
  const config = SPEAKER_DISPLAY[speaker];

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-end',
        alignItems: config.side === 'left' ? 'flex-start' : 'flex-end',
        paddingLeft: config.side === 'left' ? 40 : 0,
        paddingRight: config.side === 'right' ? 40 : 0,
        paddingBottom: 280,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 420,
          height: 620,
          borderRadius: 24,
          overflow: 'hidden',
          border: isActive ? `4px solid ${config.color}` : '4px solid transparent',
          boxShadow: isActive
            ? `0 0 32px ${config.color}88`
            : '0 8px 24px rgba(0,0,0,0.35)',
          background: `linear-gradient(180deg, ${config.color}55 0%, #111827 100%)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: 'center',
          opacity: isActive ? 1 : 0.72,
          transform: isActive ? 'scale(1.02)' : 'scale(1)',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '35%',
            fontFamily: 'sans-serif',
            fontSize: 120,
            fontWeight: 800,
            color: '#ffffff44',
          }}
        >
          {config.name.slice(0, 1)}
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            fontFamily: 'sans-serif',
            fontSize: 28,
            fontWeight: 700,
            color: '#ffffff',
            textShadow: '0 2px 8px rgba(0,0,0,0.8)',
          }}
        >
          {config.name}
        </div>
      </div>
    </AbsoluteFill>
  );
};
