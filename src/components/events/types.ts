import type {ResolvedEvent} from '../../lib/types';

export type EventViewProps<E extends ResolvedEvent = ResolvedEvent> = {
  event: E;
  from: number;
  durationInFrames: number;
};
