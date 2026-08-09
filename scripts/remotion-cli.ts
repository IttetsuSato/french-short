#!/usr/bin/env node
import {spawn} from 'node:child_process';

const parseArgs = (argv: string[]) => {
  let voiceover = 'sample';
  const rest: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === '--voiceover') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('Missing value for --voiceover');
      }
      voiceover = next;
      i += 1;
      continue;
    }

    if (arg.startsWith('--voiceover=')) {
      const value = arg.slice('--voiceover='.length).trim();
      if (!value) {
        throw new Error('Missing value for --voiceover=');
      }
      voiceover = value;
      continue;
    }

    rest.push(arg);
  }

  return {voiceover, rest};
};

const mode = process.argv[2];

if (mode !== 'studio' && mode !== 'render') {
  console.error('Usage: tsx scripts/remotion-cli.ts <studio|render> [...args]');
  process.exit(1);
}

const {voiceover, rest} = parseArgs(process.argv.slice(3));

const remotionArgs =
  mode === 'studio' ? ['studio', ...rest] : ['render', ...rest];

if (mode === 'render' && rest.length === 0) {
  remotionArgs.push('FrenchShort', 'out/french-short.mp4');
}

console.log(`[remotion] voiceover run: ${voiceover}`);

const child = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['remotion', ...remotionArgs],
  {
    cwd: process.cwd(),
    stdio: 'inherit',
    env: {
      ...process.env,
      REMOTION_VOICEOVER: voiceover,
    },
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
