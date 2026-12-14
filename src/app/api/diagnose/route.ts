import { NextResponse } from "next/server";
import { analyzeStudentSteps } from "@/lib/diagnose/analyzer";
import { DiagnoseRequestSchema } from "@/types/diagnosis";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = DiagnoseRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid diagnostic request payload.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        {
          error:
            "Server is missing ANTHROPIC_API_KEY. Configure it in .env.local to run live step analysis.",
        },
        { status: 503 }
      );
    }

    const result = await analyzeStudentSteps({
      problem: parsed.data.problem,
      steps: parsed.data.steps,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected diagnostic error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
