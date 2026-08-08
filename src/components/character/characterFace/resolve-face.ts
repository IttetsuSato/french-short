import type {
  CharacterFaceConfig,
  ExpressionId,
  ExpressionPreset,
  FaceSlots,
  ResolvedFaceLayer,
} from './face-types';
import {FACE_DRAW_ORDER} from './face-types';

const mergeSlots = (
  base: FaceSlots,
  preset: ExpressionPreset,
): FaceSlots => {
  return {
    back: preset.back ?? base.back,
    base: preset.base ?? base.base,
    cheek: preset.cheek !== undefined ? preset.cheek : base.cheek,
    line: preset.line !== undefined ? preset.line : base.line,
    hatShadow:
      preset.hatShadow !== undefined ? preset.hatShadow : base.hatShadow,
    eyes: preset.eyes !== undefined ? preset.eyes : base.eyes,
    brows: preset.brows !== undefined ? preset.brows : base.brows,
    mouth: preset.mouth !== undefined ? preset.mouth : base.mouth,
    extras: preset.extras ?? base.extras,
    front: preset.front !== undefined ? preset.front : base.front,
    doll: preset.doll !== undefined ? preset.doll : base.doll,
  };
};

const collectPartIds = (slots: FaceSlots): string[] => {
  const ids: string[] = [];

  for (const key of FACE_DRAW_ORDER) {
    const value = slots[key];

    if (Array.isArray(value)) {
      ids.push(...value);
      continue;
    }

    if (value) {
      ids.push(value);
    }
  }

  return ids;
};

const toLayers = (
  config: CharacterFaceConfig,
  partIds: string[],
): ResolvedFaceLayer[] => {
  return partIds.map((id) => {
    const relative = config.parts[id];

    if (!relative) {
      throw new Error(
        `Unknown face part "${id}" in config "${config.assetRoot}"`,
      );
    }

    return {
      id,
      src: `${config.assetRoot}/${relative}`,
    };
  });
};

export type ResolveFaceOptions = {
  config: CharacterFaceConfig;
  expression?: ExpressionId;
  speaking?: boolean;
  frame?: number;
};

export const resolveFaceLayers = ({
  config,
  expression,
  speaking = false,
  frame = 0,
}: ResolveFaceOptions): {
  layers: ResolvedFaceLayer[];
  expression: ExpressionId;
  lipSyncEnabled: boolean;
} => {
  const expressionId = expression ?? config.defaultExpression;
  const preset = config.expressions[expressionId] ?? {};
  const slots = mergeSlots(config.baseSlots, preset);
  const lipSyncEnabled = preset.lipSyncEnabled !== false;

  if (speaking && lipSyncEnabled) {
    const interval = Math.max(config.lipSync.intervalFrames, 1);
    const mouthOpen = Math.floor(frame / interval) % 2 === 1;
    slots.mouth = mouthOpen ? config.lipSync.open : config.lipSync.closed;
  }

  return {
    layers: toLayers(config, collectPartIds(slots)),
    expression: expressionId,
    lipSyncEnabled,
  };
};
