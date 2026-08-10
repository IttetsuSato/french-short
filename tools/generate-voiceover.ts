import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import {
  ELEVENLABS_MODEL_ID,
  SPEAKER_VOICE_ENV,
} from '../src/lib/constants';
import {detectLanguage} from '../src/lib/detect-language';
import {parseScriptJson} from '../src/lib/parse-script';
import type {SpeakerId, VideoScript, VoiceoverManifest} from '../src/lib/types';

const projectRoot = process.cwd();

const parseEnvValue = (raw: string): string => {
  let value = raw.trim();

  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }

  return value.trim();
};

const loadEnvFile = () => {
  const envPath = path.join(projectRoot, '.env');

  if (!existsSync(envPath)) {
    return;
  }

  const content = readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = parseEnvValue(trimmed.slice(separatorIndex + 1));

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
};

const getVoiceId = (speaker: SpeakerId): string => {
  const envKey = SPEAKER_VOICE_ENV[speaker];
  const voiceId = process.env[envKey] ?? '';

  if (!voiceId) {
    throw new Error(
      `Voice ID for ${speaker} is not set. Check ${envKey} in .env`,
    );
  }

  return voiceId;
};

const synthesize = async (
  text: string,
  speaker: SpeakerId,
  language: 'fr' | 'ja',
): Promise<Buffer> => {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY is not set in .env');
  }

  const voiceId = getVoiceId(speaker);

  // apply_language_text_normalization は現状日本語のみサポート
  const body: Record<string, unknown> = {
    text,
    model_id: ELEVENLABS_MODEL_ID,
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  };

  if (language === 'ja') {
    body.language_code = 'ja';
    body.apply_language_text_normalization = true;
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ElevenLabs API error (${response.status}): ${errorText}`);
  }

  return Buffer.from(await response.arrayBuffer());
};

const listSpeechEvents = (script: VideoScript) =>
  script.events.filter((event) => event.type === 'speech');

const cacheKey = (speaker: SpeakerId, text: string) => `${speaker}\0${text}`;

const formatRunId = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
};

const parseArgs = (argv: string[]) => {
  const positional = argv.filter((arg) => !arg.startsWith('--'));
  const inputPath =
    positional[0] ?? path.join(projectRoot, 'scripts', 'sample.json');

  return {inputPath};
};

const isSampleScript = (inputPath: string): boolean => {
  const resolved = path.resolve(inputPath);
  const samplePath = path.resolve(projectRoot, 'scripts', 'sample.json');

  return resolved === samplePath;
};

const main = async () => {
  loadEnvFile();

  const {inputPath} = parseArgs(process.argv.slice(2));
  const absoluteInput = path.resolve(inputPath);

  if (!existsSync(absoluteInput)) {
    throw new Error(`Script not found: ${absoluteInput}`);
  }

  const raw = readFileSync(absoluteInput, 'utf8');
  const script = parseScriptJson(raw);
  const speeches = listSpeechEvents(script);
  const generatedAt = new Date();
  const runId = isSampleScript(absoluteInput) ? 'sample' : formatRunId(generatedAt);
  const audioDir = path.join(projectRoot, 'public', 'voiceover', runId);
  const manifestDir = path.join(projectRoot, 'manifest');
  const manifestPath = path.join(manifestDir, `${runId}.json`);

  if (existsSync(audioDir)) {
    rmSync(audioDir, {recursive: true, force: true});
  }

  mkdirSync(audioDir, {recursive: true});
  mkdirSync(manifestDir, {recursive: true});

  const sourceScript = path
    .relative(projectRoot, absoluteInput)
    .replaceAll('\\', '/');

  const audioFileBySpeechId = new Map<string, string>();

  /** 同一 generate 内: speaker+text → 音声バッファ */
  const bufferByKey = new Map<string, Buffer>();
  let generated = 0;
  let reusedInRun = 0;

  for (const event of speeches) {
    const audioFile = `${event.id}.mp3`;
    const outputPath = path.join(audioDir, audioFile);
    const language = detectLanguage(event.text);
    const key = cacheKey(event.speaker, event.text);
    let audioBuffer = bufferByKey.get(key);

    if (audioBuffer) {
      console.log(
        `Reuse-in-run ${event.id} (${event.speaker}, ${language}): ${event.text}`,
      );
      reusedInRun += 1;
    } else {
      console.log(
        `Generating ${event.id} (${event.speaker}, ${language}): ${event.text}`,
      );
      audioBuffer = await synthesize(event.text, event.speaker, language);
      bufferByKey.set(key, audioBuffer);
      generated += 1;
    }

    writeFileSync(outputPath, audioBuffer);
    audioFileBySpeechId.set(event.id, audioFile);
  }

  const snapshotScript: VideoScript = {
    ...script,
    events: script.events.map((event) => {
      if (event.type !== 'speech') {
        return event;
      }

      return {
        ...event,
        audioFile: audioFileBySpeechId.get(event.id),
      };
    }),
  };

  const manifest: VoiceoverManifest = {
    compositionId: 'FrenchShort',
    generatedAt: generatedAt.toISOString(),
    sourceScript,
    script: snapshotScript,
  };

  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(`\nSaved voiceover run: public/voiceover/${runId}/`);
  console.log(
    `Summary: api_calls=${generated}, reused_in_run=${reusedInRun}, speeches=${speeches.length}`,
  );
  console.log(`Manifest: manifest/${runId}.json`);
  console.log(`\nPreview:\n  npm run dev -- --manifest=${runId}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
