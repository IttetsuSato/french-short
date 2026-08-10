import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';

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

/** `.env` を読み込み、未設定の `process.env` キーだけ埋める */
export const loadEnvFile = (projectRoot = process.cwd()): void => {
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

export const parseEnvBool = (
  raw: string | undefined,
  defaultValue: boolean,
): boolean => {
  if (raw === undefined || raw.trim() === '') {
    return defaultValue;
  }

  const normalized = raw.trim().toLowerCase();

  if (['1', 'true', 'yes', 'on'].includes(normalized)) {
    return true;
  }

  if (['0', 'false', 'no', 'off'].includes(normalized)) {
    return false;
  }

  throw new Error(
    `Invalid boolean env value "${raw}". Use true/false (or 1/0, yes/no, on/off).`,
  );
};
