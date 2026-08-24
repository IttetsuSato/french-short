import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import {detectLanguage} from '../src/lib/detect-language';
import {loadEnvFile} from '../src/lib/load-env';
import {parseScriptJson} from '../src/lib/parse-script';
import type {SpeakerId, VideoScript, VoiceoverManifest} from '../src/lib/types';
import {synthesizeSpeech} from './lib/synthesize-speech';

const projectRoot = process.cwd();

const listSpeechEvents = (script: VideoScript) =>
  script.events.filter((event) => event.component === 'Speech');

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
    const language = detectLanguage(event.props.text);
    const key = cacheKey(event.props.speaker, event.props.text);
    let audioBuffer = bufferByKey.get(key);

    if (audioBuffer) {
      console.log(
        `Reuse-in-run ${event.id} (${event.props.speaker}, ${language}): ${event.props.text}`,
      );
      reusedInRun += 1;
    } else {
      console.log(
        `Generating ${event.id} (${event.props.speaker}, ${language}): ${event.props.text}`,
      );
      audioBuffer = await synthesizeSpeech(
        event.props.text,
        event.props.speaker,
        language,
      );
      bufferByKey.set(key, audioBuffer);
      generated += 1;
    }

    writeFileSync(outputPath, audioBuffer);
    audioFileBySpeechId.set(event.id, audioFile);
  }

  const snapshotScript: VideoScript = {
    ...script,
    events: script.events.map((event) => {
      if (event.component !== 'Speech') {
        return event;
      }

      return {
        ...event,
        props: {
          ...event.props,
          audioFile: audioFileBySpeechId.get(event.id),
        },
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
