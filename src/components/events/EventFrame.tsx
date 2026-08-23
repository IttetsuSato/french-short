import React from 'react';
import {Sequence} from 'remotion';

type EventFrameProps = {
  eventId: string;
  from: number;
  durationInFrames: number;
  layout?: 'absolute-fill' | 'none';
  children: React.ReactNode;
};

/** 台本イベントを Remotion Sequence に載せる共通枠 */
export const EventFrame: React.FC<EventFrameProps> = ({
  eventId,
  from,
  durationInFrames,
  layout,
  children,
}) => {
  return (
    <Sequence
      from={from}
      durationInFrames={durationInFrames}
      name={eventId}
      layout={layout}
    >
      {children}
    </Sequence>
  );
};
