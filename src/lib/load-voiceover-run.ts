import {staticFile} from 'remotion';
import {parseScriptJson} from './parse-script';
import type {VideoScript, VoiceoverManifest} from './types';

export const DEFAULT_VOICEOVER_RUN = 'sample';

export const getVoiceoverRunId = (): string => {
  const fromEnv = process.env.REMOTION_VOICEOVER?.trim();

  return fromEnv && fromEnv.length > 0 ? fromEnv : DEFAULT_VOICEOVER_RUN;
};

export const buildSpeechAudioFiles = (
  runId: string,
  manifest: VoiceoverManifest,
): Record<string, string> => {
  const files: Record<string, string> = {};

  for (const speech of manifest.speeches) {
    files[speech.id] = `${runId}/${speech.audioFile}`;
  }

  return files;
};

export const loadVoiceoverManifest = async (
  runId: string,
): Promise<VoiceoverManifest> => {
  const response = await fetch(
    staticFile(`voiceover/${runId}/manifest.json`),
  );

  if (!response.ok) {
    throw new Error(
      `Voiceover run "${runId}" not found (public/voiceover/${runId}/manifest.json). ` +
        `Generate with npm run generate:voiceover, or pass --voiceover=<runId>.`,
    );
  }

  return (await response.json()) as VoiceoverManifest;
};

export const loadVoiceoverScript = async (
  runId: string,
): Promise<VideoScript> => {
  const response = await fetch(staticFile(`voiceover/${runId}/script.json`));

  if (!response.ok) {
    throw new Error(
      `Voiceover script snapshot missing for "${runId}" (public/voiceover/${runId}/script.json).`,
    );
  }

  return parseScriptJson(await response.text());
};

export const loadVoiceoverRun = async (runId: string) => {
  const [manifest, script] = await Promise.all([
    loadVoiceoverManifest(runId),
    loadVoiceoverScript(runId),
  ]);

  return {
    runId,
    manifest,
    script,
    speechAudioFiles: buildSpeechAudioFiles(runId, manifest),
  };
};
