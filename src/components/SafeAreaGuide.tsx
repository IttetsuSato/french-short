import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

/** ショート動画向けプラットフォーム UI ガイド（public/assets 配下） */
export const SAFE_AREA_GUIDE_SRC = 'assets/ショート_ガイド.png';

export const SafeAreaGuide: React.FC = () => {
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 1000}}>
      <Img
        name="Safe area guide"
        src={staticFile(SAFE_AREA_GUIDE_SRC)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'fill',
        }}
      />
    </AbsoluteFill>
  );
};
