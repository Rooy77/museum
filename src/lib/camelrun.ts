import Anthropic from "@anthropic-ai/sdk";

// camelRun serves the Claude Managed Agents API under /anthropic (no /v1 here:
// the SDK adds /v1 itself).
export const CAMELRUN_BASE_URL = "https://run.camelai.com/anthropic";
export const CAMELRUN_MODEL = "claude-sonnet-5-5";
export const CAMELRUN_BETA = "managed-agents-2026-04-01";

export type CamelRunTurnResult = {
  reply: string;
  stopReason: string;
};

export type CamelRunAgentResult = {
  environmentId: string;
  agentId: string;
  sessionId: string;
  firstTurn: CamelRunTurnResult;
  followUp: CamelRunTurnResult;
};

export type CamelRunAgentInput = {
  prompt: string;
  followUp: string;
  agentName?: string;
  environmentName?: string;
};

function createCamelRunClient() {
  const apiKey = process.env.CAMELRUN_API_KEY;
  if (!apiKey) {
    throw new Error("CAMELRUN_API_KEY is not set");
  }
  return new Anthropic({ baseURL: CAMELRUN_BASE_URL, apiKey });
}

type CamelRunClient = ReturnType<typeof createCamelRunClient>;

async function runTurn(
  client: CamelRunClient,
  sessionId: string,
  text: string
): Promise<CamelRunTurnResult> {
  const stream = await client.beta.sessions.events.stream(sessionId, {
    event_deltas: ["agent.message"],
  });

  const timeout = setTimeout(() => stream.controller.abort(), 180_000);
  let timedOut = false;
  stream.controller.signal.addEventListener("abort", () => {
    timedOut = true;
  });

  try {
    await client.beta.sessions.events.send(
      sessionId,
      {
        events: [
          { type: "user.message", content: [{ type: "text", text }] },
        ],
      },
      { headers: { "anthropic-beta": CAMELRUN_BETA } }
    );

    const replies: string[] = [];

    for await (const event of stream) {
      if (event.type === "agent.message") {
        const reply = event.content
          .map((block) => (block.type === "text" ? block.text : ""))
          .join("");
        if (reply.trim().length > 0) replies.push(reply);
      } else if (event.type === "session.error") {
        throw new Error(
          `camelRun session error: ${event.error.type} - ${
            "message" in event.error && event.error.message
              ? event.error.message
              : "unknown error"
          }`
        );
      } else if (event.type === "session.status_terminated") {
        throw new Error("camelRun session terminated before going idle");
      } else if (event.type === "session.status_idle") {
        const stopReason = event.stop_reason.type;
        if (stopReason !== "end_turn") {
          throw new Error(
            `camelRun session stopped without end_turn: ${stopReason}`
          );
        }
        if (replies.length === 0) {
          throw new Error("camelRun turn ended without an agent.message");
        }
        return { reply: replies.join("\n"), stopReason };
      }
    }

    if (timedOut) {
      throw new Error("camelRun turn timed out waiting for session.status_idle");
    }
    throw new Error("camelRun stream ended before session.status_idle");
  } finally {
    clearTimeout(timeout);
    if (!stream.controller.signal.aborted) stream.controller.abort();
  }
}

export async function runCamelRunAgent(
  input: CamelRunAgentInput
): Promise<CamelRunAgentResult> {
  const client = createCamelRunClient();

  const environment = await client.beta.environments.create({
    name: input.environmentName ?? "plachiki-museum",
    config: { type: "cloud" },
  });

  const agent = await client.beta.agents.create({
    name: input.agentName ?? "Plachiki Museum Assistant",
    model: CAMELRUN_MODEL,
    tools: [{ type: "agent_toolset_20260401" }],
  });

  const session = await client.beta.sessions.create({
    agent: agent.id,
    environment_id: environment.id,
  });

  const firstTurn = await runTurn(client, session.id, input.prompt);
  const followUp = await runTurn(client, session.id, input.followUp);

  return {
    environmentId: environment.id,
    agentId: agent.id,
    sessionId: session.id,
    firstTurn,
    followUp,
  };
}
