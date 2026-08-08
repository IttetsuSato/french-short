import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FaceLayers} from './FaceLayers';
import type {CharacterFaceConfig, ExpressionId} from './face-types';
import {resolveFaceLayers} from './resolve-face';

export type CharacterFaceProps = {
  config: CharacterFaceConfig;
  expression?: ExpressionId;
  speaking?: boolean;
  /** true のとき左右反転（右向きなど） */
  flip?: boolean;
  /** 表示サイズ（元画像アスペクトは維持） */
  displayWidth?: number;
  /** 位置・配置は呼び出し側で指定する */
  style?: React.CSSProperties;
};

export const CharacterFace: React.FC<CharacterFaceProps> = ({
  config,
  expression,
  speaking = false,
  flip = false,
  displayWidth = 440,
  style,
}) => {
  const frame = useCurrentFrame();
  const {layers} = resolveFaceLayers({
    config,
    expression,
    speaking,
    frame,
  });

  const scale = displayWidth / config.width;
  const displayHeight = config.height * scale;

  return (
    <div
      style={{
        width: displayWidth,
        height: displayHeight,
        overflow: 'visible',
        pointerEvents: 'none',
        transform: flip ? 'scaleX(-1)' : undefined,
        ...style,
      }}
    >
      <div
        style={{
          width: config.width,
          height: config.height,
          scale,
          transformOrigin: 'top left',
        }}
      >
        <FaceLayers
          layers={layers}
          width={config.width}
          height={config.height}
        />
      </div>
    </div>
  );
};
