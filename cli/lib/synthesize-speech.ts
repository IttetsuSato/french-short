import {
  ELEVENLABS_MODEL_ID,
  SPEAKER_VOICE_ENV,
} from '../../src/lib/constants';
import type {SpeakerId} from '../../src/lib/types';

export const getVoiceId = (speaker: SpeakerId): string => {
  const envKey = SPEAKER_VOICE_ENV[speaker];
  const voiceId = process.env[envKey] ?? '';

  if (!voiceId) {
    throw new Error(
      `Voice ID for ${speaker} is not set. Check ${envKey} in .env`,
    );
  }

  return voiceId;
};

export const synthesizeSpeech = async (
  text: string,
  speaker: SpeakerId,
  language: 'fr' | 'ja',
): Promise<Buffer> => {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    throw new Error('ELEVENLABS_API_KEY is not set in .env');
  }

  const voiceId = getVoiceId(speaker);

  const body = {
    text,
    model_id: ELEVENLABS_MODEL_ID,
    language_code: language,
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  };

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
