import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {detectLanguage} from '../src/lib/detect-language';
import {loadEnvFile} from '../src/lib/load-env';
import {
  DEFAULT_MANIFEST_ID,
  normalizeManifestId,
  parseVoiceoverManifest,
} from '../src/lib/load-manifest';
import {parseScriptJson} from '../src/lib/parse-script';
import type {
  ScriptSpeechEvent,
  VideoScript,
  VoiceoverManifest,
} from '../src/lib/types';
import {synthesizeSpeech} from './lib/synthesize-speech';

const projectRoot = process.cwd();

const usage = () =>
  [
    'Usage:',
    '  npm run regenerate:voiceover -- <speech-id>',
    '  npm run regenerate:voiceover -- --manifest=<id> <speech-id>',
    '',
    'Regenerates only one Speech audio file for an existing manifest.',
    'Fails if manifest/<id>.json does not exist.',
  ].join('\n');

const parseArgs = (argv: string[]) => {
  let manifestId = DEFAULT_MANIFEST_ID;
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === '--help' || arg === '-h') {
      return {help: true as const};
    }

    if (arg === '--manifest') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('Missing value for --manifest');
      }
      manifestId = normalizeManifestId(next);
      i += 1;
      continue;
    }

    if (arg.startsWith('--manifest=')) {
      const value = arg.slice('--manifest='.length).trim();
      if (!value) {
        throw new Error('Missing value for --manifest=');
      }
      manifestId = normalizeManifestId(value);
      continue;
    }

    if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}\n\n${usage()}`);
    }

    positional.push(arg);
  }

  if (positional.length !== 1) {
    throw new Error(
      `Expected exactly one speech id.\n\n${usage()}`,
    );
  }

  return {help: false as const, manifestId, speechId: positional[0]};
};

const loadManifestOrExit = (manifestId: string): {
  manifestPath: string;
  manifest: VoiceoverManifest;
} => {
  const manifestPath = path.join(
    projectRoot,
    'manifest',
    `${manifestId}.json`,
  );

  if (!existsSync(manifestPath)) {
    console.error(
      `Manifest not found: manifest/${manifestId}.json\n` +
        `Generate with: npm run generate:voiceover`,
    );
    process.exit(1);
  }

  const raw = JSON.parse(readFileSync(manifestPath, 'utf8')) as unknown;
  const manifest = parseVoiceoverManifest(
    raw,
    `manifest/${manifestId}.json`,
  );

  return {manifestPath, manifest};
};

const findSpeechInScript = (
  script: VideoScript,
  speechId: string,
): ScriptSpeechEvent | undefined => {
  const event = script.events.find((item) => item.id === speechId);

  if (!event) {
    return undefined;
  }

  if (event.component !== 'Speech') {
    throw new Error(
      `Event "${speechId}" exists but is not Speech (component=${event.component}).`,
    );
  }

  return event;
};

/** 再生成対象は manifest スナップショット上の Speech。台本側に同 id があれば文言を優先。 */
const resolveSpeechForRegenerate = (
  manifest: VoiceoverManifest,
  speechId: string,
): {speech: ScriptSpeechEvent; audioFile: string} => {
  const fromSnapshot = findSpeechInScript(manifest.script, speechId);

  if (!fromSnapshot) {
    throw new Error(
      `Speech id "${speechId}" not found in the manifest snapshot. ` +
        `Use an id that exists in the manifest script.`,
    );
  }

  const audioFile =
    fromSnapshot.props.audioFile?.trim() || `${fromSnapshot.id}.mp3`;
  const sourcePath = path.resolve(projectRoot, manifest.sourceScript);

  if (existsSync(sourcePath)) {
    const sourceScript = parseScriptJson(readFileSync(sourcePath, 'utf8'));
    const fromSource = findSpeechInScript(sourceScript, speechId);

    if (fromSource) {
      return {speech: fromSource, audioFile};
    }
  }

  return {speech: fromSnapshot, audioFile};
};

const main = async () => {
  const parsed = parseArgs(process.argv.slice(2));

  if (parsed.help) {
    console.log(usage());
    return;
  }

  loadEnvFile();

  const {manifestId, speechId} = parsed;
  const {manifestPath, manifest} = loadManifestOrExit(manifestId);
  const {speech, audioFile} = resolveSpeechForRegenerate(manifest, speechId);
  const language = detectLanguage(speech.props.text);
  const audioDir = path.join(projectRoot, 'public', 'voiceover', manifestId);
  const outputPath = path.join(audioDir, audioFile);

  mkdirSync(audioDir, {recursive: true});

  console.log(
    `Regenerating ${speech.id} (${speech.props.speaker}, ${language}): ${speech.props.text}`,
  );

  const audioBuffer = await synthesizeSpeech(
    speech.props.text,
    speech.props.speaker,
    language,
  );
  writeFileSync(outputPath, audioBuffer);

  const updatedScript: VideoScript = {
    ...manifest.script,
    events: manifest.script.events.map((event) => {
      if (event.id !== speech.id || event.component !== 'Speech') {
        return event;
      }

      return {
        ...event,
        props: {
          ...speech.props,
          audioFile,
        },
      };
    }),
  };

  const updatedManifest: VoiceoverManifest = {
    ...manifest,
    generatedAt: new Date().toISOString(),
    script: updatedScript,
  };

  writeFileSync(
    manifestPath,
    `${JSON.stringify(updatedManifest, null, 2)}\n`,
  );

  console.log(`\nUpdated: public/voiceover/${manifestId}/${audioFile}`);
  console.log(`Manifest: manifest/${manifestId}.json`);
  console.log(`\nPreview:\n  npm run dev -- --manifest=${manifestId}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
