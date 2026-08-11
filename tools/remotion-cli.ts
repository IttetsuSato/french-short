#!/usr/bin/env node
import {spawn} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {loadEnvFile, parseEnvBool} from '../src/lib/load-env';
import {
  DEFAULT_MANIFEST_ID,
  normalizeManifestId,
} from '../src/lib/load-manifest';

const projectRoot = process.cwd();
const propsPath = path.join(projectRoot, '.remotion-input-props.json');

const parseArgs = (argv: string[]) => {
  let manifestId = DEFAULT_MANIFEST_ID;
  const rest: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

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

    rest.push(arg);
  }

  return {manifestId, rest};
};

const loadManifestFile = (manifestId: string) => {
  const manifestPath = path.join(
    projectRoot,
    'manifest',
    `${manifestId}.json`,
  );

  if (!existsSync(manifestPath)) {
    throw new Error(
      `Manifest not found: manifest/${manifestId}.json\n` +
        `Generate with npm run generate:voiceover, or pass --manifest=<id>.`,
    );
  }

  return JSON.parse(readFileSync(manifestPath, 'utf8')) as unknown;
};

const mode = process.argv[2];

if (mode !== 'studio' && mode !== 'render') {
  console.error('Usage: tsx tools/remotion-cli.ts <studio|render> [...args]');
  process.exit(1);
}

loadEnvFile(projectRoot);

const {manifestId, rest} = parseArgs(process.argv.slice(3));
const manifest = loadManifestFile(manifestId);

const enableBgm =
  mode === 'render'
    ? true
    : parseEnvBool(process.env.ENABLE_BGM, false);
const showSafeAreaGuide = parseEnvBool(
  process.env.SHOW_SAFE_AREA_GUIDE,
  false,
);

const propsPayload = {
  events: [],
  durationInFrames: 1,
  enableBgm,
  showSafeAreaGuide,
  manifestId,
  manifest,
};

writeFileSync(propsPath, `${JSON.stringify(propsPayload, null, 2)}\n`);

const remotionArgs =
  mode === 'studio'
    ? ['studio', `--props=${propsPath}`, ...rest]
    : ['render', `--props=${propsPath}`, ...rest];

if (mode === 'render' && rest.length === 0) {
  remotionArgs.push('FrenchShort', `out/${manifestId}.mp4`);
}

console.log(`[remotion] manifest: ${manifestId} (manifest/${manifestId}.json)`);
console.log(
  `[remotion] enableBgm=${enableBgm} showSafeAreaGuide=${showSafeAreaGuide}` +
    ` (studio: ENABLE_BGM, default off; render: always on)`,
);

const child = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['remotion', ...remotionArgs],
  {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32',
  },
);

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 1);
});
