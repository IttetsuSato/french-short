import React from 'react';
import {Img, staticFile} from 'remotion';
import type {ResolvedFaceLayer} from './face-types';

type FaceLayersProps = {
  layers: ResolvedFaceLayer[];
  width: number;
  height: number;
};

export const FaceLayers: React.FC<FaceLayersProps> = ({
  layers,
  width,
  height,
}) => {
  return (
    <div style={{position: 'relative', width, height}}>
      {layers.map((layer) => (
        <Img
          key={layer.id}
          src={staticFile(layer.src)}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width,
            height,
          }}
        />
      ))}
    </div>
  );
};
