import {
  DEFAULT_LINE_DURATION_FRAMES,
  DEFAULT_SFX_DURATION_FRAMES,
  SFX_FILES,
  SFX_LABEL,
  SPEAKER_LABELS,
} from './constants';
import type {ScriptLine} from './types';

const FRENCH_PATTERN = /[àâäéèêëïîôùûüçœæÀÂÄÉÈÊËÏÎÔÙÛÜÇŒÆ]/;

const detectLanguage = (text: string): 'fr' | 'ja' => {
  if (FRENCH_PATTERN.test(text)) {
    return 'fr';
  }

  if (/[a-zA-Z]/.test(text) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(text)) {
    return 'fr';
  }

  return 'ja';
};

export const parseTsv = (raw: string): ScriptLine[] => {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('発言者'))
    .map((line, index) => {
      const [speakerLabel, ...textParts] = line.split('\t');
      const text = textParts.join('\t').trim();
      const id = `line-${String(index + 1).padStart(3, '0')}`;

      if (!speakerLabel || !text) {
        throw new Error(`Invalid TSV line at row ${index + 1}: ${line}`);
      }

      const label = speakerLabel.trim();

      if (label === SFX_LABEL) {
        const sfxFile = SFX_FILES[text];

        if (!sfxFile) {
          throw new Error(
            `Unknown SFX "${text}" at row ${index + 1}. Available: ${Object.keys(SFX_FILES).join(', ')}`,
          );
        }

        return {
          id,
          kind: 'sfx' as const,
          speakerLabel: SFX_LABEL,
          text,
          sfxFile,
        };
      }

      const speaker = SPEAKER_LABELS[label];

      if (!speaker) {
        throw new Error(`Unknown speaker "${label}" at row ${index + 1}`);
      }

      return {
        id,
        kind: 'dialogue' as const,
        speaker,
        speakerLabel: label,
        text,
        language: detectLanguage(text),
      };
    });
};

export const buildDefaultDurations = (lines: ScriptLine[]): number[] => {
  return lines.map((line) =>
    line.kind === 'sfx'
      ? DEFAULT_SFX_DURATION_FRAMES
      : DEFAULT_LINE_DURATION_FRAMES,
  );
};
