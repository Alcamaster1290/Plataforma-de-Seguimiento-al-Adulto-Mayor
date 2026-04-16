import Anthropic from "@anthropic-ai/sdk";
import { requireAnthropicApiKey } from "@/lib/server/env";

let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: requireAnthropicApiKey() });
  }

  return client;
}
