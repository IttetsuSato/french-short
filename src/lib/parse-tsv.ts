import {DEFAULT_LINE_DURATION_FRAMES, SPEAKER_LABELS} from './constants';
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

      if (!speakerLabel || !text) {
        throw new Error(`Invalid TSV line at row ${index + 1}: ${line}`);
      }

      const speaker = SPEAKER_LABELS[speakerLabel.trim()];

      if (!speaker) {
        throw new Error(`Unknown speaker "${speakerLabel}" at row ${index + 1}`);
      }

      return {
        id: `line-${String(index + 1).padStart(3, '0')}`,
        speaker,
        speakerLabel: speakerLabel.trim(),
        text,
        language: detectLanguage(text),
      };
    });
};

export const buildDefaultDurations = (lineCount: number): number[] => {
  return Array.from({length: lineCount}, () => DEFAULT_LINE_DURATION_FRAMES);
};
