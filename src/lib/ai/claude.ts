import Anthropic from "@anthropic-ai/sdk";

let _client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "ANTHROPIC_API_KEY no está configurada. Agrégala en las variables de entorno de Vercel y haz un nuevo deployment.",
      );
    }
    _client = new Anthropic({ apiKey });
  }
  return _client;
}
