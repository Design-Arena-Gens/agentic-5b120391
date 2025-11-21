import { NextResponse } from "next/server";
import { z } from "zod";
import { generateScenario } from "@/lib/generator";

const payloadSchema = z.object({
  idea: z.string().min(10, "Merci de décrire l'idée avec un peu plus de détails."),
  businessContext: z.string().max(1200).optional(),
  systems: z
    .union([
      z.array(z.string()),
      z
        .string()
        .transform((value) =>
          value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        ),
    ])
    .optional()
    .transform((value) => value ?? []),
  goals: z.string().max(1200).optional(),
  complexity: z
    .enum(["prototype", "production", "enterprise"])
    .default("production"),
});

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = payloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ValidationError",
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const scenario = await generateScenario(parsed.data);

    return NextResponse.json(scenario, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Scenario generation failed", error);
    return NextResponse.json(
      {
        error: "InternalError",
        message:
          "Impossible de générer le scénario pour le moment. Réessaie dans quelques instants.",
      },
      { status: 500 }
    );
  }
}
