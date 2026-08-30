import React from 'react';
import type {
  ResolvedEvent,
  ScriptComponentName,
} from '../../lib/types';
import {Bgm} from './Bgm';
import {Background} from './Background';
import {Movie} from './Movie';
import {Sfx} from './Sfx';
import {Speech} from './Speech';
import {Subtitle} from './Subtitle';
import type {EventViewProps} from './types';

type EventComponentMap = {
  [K in ScriptComponentName]: React.FC<
    EventViewProps<Extract<ResolvedEvent, {component: K}>>
  >;
};

export const EVENT_COMPONENTS: EventComponentMap = {
  Speech,
  Subtitle,
  Bgm,
  Sfx,
  Movie,
  Background,
};

export const secondsToFrames = (seconds: number, fps: number): number =>
  Math.max(Math.ceil(seconds * fps), 1);

export const getEventDurationInFrames = (
  event: ResolvedEvent,
  from: number,
  fps: number,
  compositionDurationInFrames: number,
): number => {
  if (event.component === 'Bgm' || event.component === 'Background') {
    if (event.durationSeconds !== undefined) {
      return secondsToFrames(event.durationSeconds, fps);
    }

    return Math.max(compositionDurationInFrames - from, 1);
  }

  return secondsToFrames(event.durationSeconds, fps);
};

/** component 名から対応コンポーネントを描画（型はレジストリで担保） */
export const renderEvent = (
  event: ResolvedEvent,
  from: number,
  durationInFrames: number,
): React.ReactNode => {
  const Component = EVENT_COMPONENTS[event.component] as React.FC<
    EventViewProps<ResolvedEvent>
  >;

  return (
    <Component
      key={event.id}
      event={event}
      from={from}
      durationInFrames={durationInFrames}
    />
  );
};
