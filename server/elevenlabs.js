import { config } from "./config.js";

export async function generateElevenLabsSpeech({ text, apiKey, voiceId }) {
  const selectedApiKey = apiKey || config.elevenlabsApiKey;
  const selectedVoiceId = voiceId || config.elevenlabsVoiceId;
  if (!selectedApiKey) throw new Error("ElevenLabs API key is required.");
  if (!selectedVoiceId) throw new Error("ElevenLabs voice ID is required.");
  if (!text?.trim()) throw new Error("Text is required.");

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${selectedVoiceId}`, {
    method: "POST",
    headers: {
      "xi-api-key": selectedApiKey,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_v3",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.35,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`ElevenLabs failed (${response.status}): ${await response.text()}`);
  }

  return Buffer.from(await response.arrayBuffer());
}
