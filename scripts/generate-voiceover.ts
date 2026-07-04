import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {
  ELEVENLABS_MODEL_ID,
  SPEAKER_LABELS,
  SPEAKER_VOICE_ENV,
} from '../src/lib/constants';
import type {SpeakerId} from '../src/lib/types';

const projectRoot = process.cwd();

type ParsedLine = {
  id: string;
  speaker: SpeakerId;
  speakerLabel: string;
  text: string;
  language: 'fr' | 'ja';
};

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

const detectLanguage = (text: string): 'fr' | 'ja' => {
  if (/[àâäéèêëïîôùûüçœæ]/i.test(text)) {
    return 'fr';
  }

  if (/[a-zA-Z]/.test(text) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(text)) {
    return 'fr';
  }

  return 'ja';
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

const parseTsv = (raw: string): ParsedLine[] => {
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
        throw new Error(
          `Unknown speaker "${speakerLabel}" at row ${index + 1}`,
        );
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

const synthesize = async (
  text: string,
  speaker: SpeakerId,
): Promise<Buffer> => {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY is not set in .env');
  }

  const voiceId = getVoiceId(speaker);

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: ELEVENLABS_MODEL_ID,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ElevenLabs API error (${response.status}): ${errorText}`);
  }

  return Buffer.from(await response.arrayBuffer());
};

const main = async () => {
  loadEnvFile();

  const inputPath =
    process.argv[2] ?? path.join(projectRoot, 'data', 'sample.tsv');
  const outputDir = path.join(projectRoot, 'public', 'voiceover');
  const manifestPath = path.join(outputDir, 'manifest.json');

  mkdirSync(outputDir, {recursive: true});

  const raw = readFileSync(inputPath, 'utf8');
  const lines = parseTsv(raw);

  const manifest = {
    compositionId: 'FrenchShort',
    generatedAt: new Date().toISOString(),
    sourceTsv: path.relative(projectRoot, inputPath),
    lines: [] as Array<{
      id: string;
      speaker: SpeakerId;
      speakerLabel: string;
      text: string;
      language: 'fr' | 'ja';
      audioFile: string;
    }>,
  };

  for (const line of lines) {
    const audioFile = `${line.id}.mp3`;
    const outputPath = path.join(outputDir, audioFile);

    console.log(
      `Generating ${line.id} (${line.speaker}, ${line.language}): ${line.text}`,
    );

    const audioBuffer = await synthesize(line.text, line.speaker);
    writeFileSync(outputPath, audioBuffer);

    manifest.lines.push({
      id: line.id,
      speaker: line.speaker,
      speakerLabel: line.speakerLabel,
      text: line.text,
      language: line.language,
      audioFile,
    });
  }

  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const manifestTsPath = path.join(
    projectRoot,
    'src',
    'data',
    'voiceover-manifest.ts',
  );
  const audioFiles = manifest.lines.map((line) => line.audioFile);
  writeFileSync(
    manifestTsPath,
    `/** Auto-generated by npm run generate:voiceover — do not edit manually */\nexport const voiceoverAudioFiles: string[] = ${JSON.stringify(audioFiles, null, 2)};\n`,
  );

  console.log(`\nSaved ${manifest.lines.length} files to public/voiceover/`);
  console.log(`Manifest: ${manifestPath}`);
  console.log(`Remotion props: ${manifestTsPath}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
