import { NextRequest, NextResponse } from "next/server";
import { runCamelRunAgent } from "@/lib/camelrun";

export async function POST(request: NextRequest) {
  if (!process.env.CAMELRUN_API_KEY) {
    return NextResponse.json(
      { error: "CAMELRUN_API_KEY is not set" },
      { status: 500 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    prompt?: string;
    followUp?: string;
  };

  try {
    const result = await runCamelRunAgent({
      prompt:
        body.prompt ??
        "Say hello to the Plachiki Museum visitor in one short sentence.",
      followUp:
        body.followUp ??
        "Repeat the main word of your previous answer in one word.",
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("CamelRun error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "CamelRun error" },
      { status: 502 }
    );
  }
}
