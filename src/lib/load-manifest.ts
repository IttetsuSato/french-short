import {parseScript} from './parse-script';
import type {VideoScript, VoiceoverManifest} from './types';

export const DEFAULT_MANIFEST_ID = 'sample';

/** CLI は id のみ（拡張子・パス不可） */
export const normalizeManifestId = (raw: string): string => {
  const id = raw.trim();

  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)) {
    throw new Error(
      `Invalid manifest id "${raw}". Pass an id only (e.g. sample, 20260810-210530).`,
    );
  }

  return id;
};

export const buildSpeechAudioFiles = (
  manifestId: string,
  script: VideoScript,
): Record<string, string> => {
  const files: Record<string, string> = {};

  for (const event of script.events) {
    if (event.component === 'Speech' && event.props.audioFile) {
      files[event.id] = `${manifestId}/${event.props.audioFile}`;
    }
  }

  return files;
};

export const parseVoiceoverManifest = (
  raw: unknown,
  context: string,
): VoiceoverManifest => {
  if (
    typeof raw !== 'object' ||
    raw === null ||
    !('script' in raw) ||
    !('compositionId' in raw) ||
    !('generatedAt' in raw) ||
    !('sourceScript' in raw)
  ) {
    throw new Error(
      `Invalid manifest at ${context}. Expected compositionId, generatedAt, sourceScript, and script.`,
    );
  }

  const record = raw as Record<string, unknown>;

  if (
    typeof record.compositionId !== 'string' ||
    typeof record.generatedAt !== 'string' ||
    typeof record.sourceScript !== 'string'
  ) {
    throw new Error(`Invalid manifest metadata at ${context}.`);
  }

  return {
    compositionId: record.compositionId,
    generatedAt: record.generatedAt,
    sourceScript: record.sourceScript,
    script: parseScript(record.script),
  };
};

export const loadManifestRun = (params: {
  manifestId: string;
  manifest: unknown;
}) => {
  const manifest = parseVoiceoverManifest(
    params.manifest,
    `manifest/${params.manifestId}.json`,
  );

  return {
    manifestId: params.manifestId,
    manifest,
    script: manifest.script,
    speechAudioFiles: buildSpeechAudioFiles(
      params.manifestId,
      manifest.script,
    ),
  };
};
