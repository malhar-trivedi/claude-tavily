import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { ZodType } from "zod";

export const MODEL = "claude-sonnet-5-5";

let client: Anthropic | null = null;

export async function parseWith<T>(
  schema: ZodType<T>,
  system: string,
  user: string,
  effort: "low" | "medium",
): Promise<T> {
  client ??= new Anthropic();
  const res = await client.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    system,
    messages: [{ role: "user", content: user }],
    output_config: { format: zodOutputFormat(schema), effort },
  });
  if (res.stop_reason === "refusal") throw new Error("Claude refused the request");
  if (res.parsed_output == null) throw new Error("Claude returned no parsed output");
  return res.parsed_output as T;
}
