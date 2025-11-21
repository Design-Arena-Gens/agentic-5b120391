"use client";

import { useCallback, useEffect, useState } from "react";
import type { ScenarioPlan } from "@/lib/types";
import {
  ScenarioForm,
  initialScenarioFormState,
  type ScenarioFormState,
} from "@/components/scenario-form";
import { ScenarioResult } from "@/components/scenario-result";
import { LoadingDots } from "@/components/loading-dots";

export default function Home() {
  const [scenario, setScenario] = useState<ScenarioPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const callGeneration = useCallback(async (payload: ScenarioFormState) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          idea: payload.idea,
          businessContext: payload.businessContext,
          systems: payload.systems
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          goals: payload.goals,
          complexity: payload.complexity,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(
          body?.message ??
            "Impossible de générer le scénario. Vérifie les informations et réessaie."
        );
      }

      const plan = (await response.json()) as ScenarioPlan;
      setScenario(plan);
    } catch (exception) {
      console.error(exception);
      setError(
        exception instanceof Error
          ? exception.message
          : "Une erreur inconnue est survenue."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void callGeneration(initialScenarioFormState);
  }, [callGeneration]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-black py-10 text-slate-100">
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-4 md:px-8">
        <ScenarioForm onGenerate={callGeneration} loading={loading} />
        {loading && (
          <div className="flex items-center gap-3 rounded-3xl border border-blue-500/40 bg-blue-900/30 px-6 py-4 text-sm text-blue-100 shadow-lg">
            <LoadingDots />{" "}
            <span>
              Assemblage du scénario Make + IA en cours. Préparation des modules
              intelligents…
            </span>
          </div>
        )}
        {error && (
          <div className="rounded-3xl border border-red-500/40 bg-red-900/30 px-6 py-4 text-sm text-red-100 shadow-lg">
            {error}
          </div>
        )}
        {scenario && !loading && <ScenarioResult plan={scenario} />}
      </main>
    </div>
  );
}
