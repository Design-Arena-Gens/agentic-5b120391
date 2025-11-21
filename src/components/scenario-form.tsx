import { useState } from "react";
import type { ScenarioInput } from "@/lib/types";

const defaultIdea =
  "Automatiser la qualification des leads entrants et déclencher les bonnes actions commerciales.";

const complexityOptions: {
  label: string;
  value: ScenarioInput["complexity"];
  description: string;
}[] = [
  {
    label: "Prototype rapide",
    value: "prototype",
    description: "Idéal pour valider le use case avec une première boucle IA + Make.",
  },
  {
    label: "Production maîtrisée",
    value: "production",
    description:
      "Inclut monitoring, prompts versionnés et quelques garde-fous humains.",
  },
  {
    label: "Enterprise scale",
    value: "enterprise",
    description:
      "Gouvernance avancée, observabilité complète et orchestrations multi-équipes.",
  },
];

export type ScenarioFormState = {
  idea: string;
  businessContext: string;
  systems: string;
  goals: string;
  complexity: ScenarioInput["complexity"];
};

export const initialScenarioFormState: ScenarioFormState = {
  idea: defaultIdea,
  businessContext:
    "Scale-up B2B SaaS avec HubSpot CRM, Slack pour la collaboration, et une équipe SDR de 5 personnes.",
  systems: "HubSpot, Slack, Google Sheets, Clearbit",
  goals:
    "Prioriser les leads à fort potentiel, générer un premier message personnalisé et mesurer l'impact.",
  complexity: "production",
};

export function ScenarioForm({
  onGenerate,
  loading,
}: {
  onGenerate: (payload: ScenarioFormState) => void;
  loading: boolean;
}) {
  const [state, setState] = useState<ScenarioFormState>(
    initialScenarioFormState
  );

  function updateState<Key extends keyof ScenarioFormState>(
    key: Key,
    value: ScenarioFormState[Key]
  ) {
    setState((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onGenerate(state);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 rounded-3xl border border-slate-200 bg-white/70 p-6 shadow-lg backdrop-blur md:p-8"
    >
      <header className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-[0.2em] text-blue-500">
          Architecte Make + IA
        </span>
        <h1 className="text-2xl font-semibold text-slate-900 md:text-3xl">
          Décris ton idée, je construis le scénario Make intelligent.
        </h1>
        <p className="text-sm text-slate-600 md:text-base">
          L&apos;assistant conçoit triggers, modules, prompts et garde-fous pour
          industrialiser ton automatisation.
        </p>
      </header>

      <div className="grid gap-4">
        <label className="grid gap-2">
          <span className="text-sm font-medium text-slate-800">
            Idée ou problème à résoudre
          </span>
          <textarea
            required
            value={state.idea}
            onChange={(event) => updateState("idea", event.target.value)}
            placeholder="Ex: Automatiser la qualification..."
            className="min-h-[120px] resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 md:text-base"
          />
        </label>

        <label className="grid gap-2">
          <span className="text-sm font-medium text-slate-800">
            Contexte business
          </span>
          <textarea
            value={state.businessContext}
            onChange={(event) =>
              updateState("businessContext", event.target.value)
            }
            placeholder="Secteur, équipe, volume, contraintes..."
            className="min-h-[100px] resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 md:text-base"
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-800">
              Outils & données disponibles
            </span>
            <input
              value={state.systems}
              onChange={(event) => updateState("systems", event.target.value)}
              placeholder="HubSpot, Slack, Notion..."
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 md:text-base"
            />
            <span className="text-xs text-slate-500">
              Liste-les séparés par des virgules, l&apos;IA s&apos;adaptera.
            </span>
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-800">
              Objectifs principaux
            </span>
            <input
              value={state.goals}
              onChange={(event) => updateState("goals", event.target.value)}
              placeholder="Réduction du temps de traitement, satisfaction..."
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 md:text-base"
            />
          </label>
        </div>
      </div>

      <fieldset className="grid gap-3">
        <legend className="text-sm font-medium text-slate-800">
          Niveau d&apos;industrialisation
        </legend>
        <div className="grid gap-3 md:grid-cols-3">
          {complexityOptions.map((option) => {
            const isActive = state.complexity === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => updateState("complexity", option.value)}
                className={`rounded-2xl border px-4 py-4 text-left transition ${
                  isActive
                    ? "border-blue-500 bg-blue-50 text-blue-700 shadow-lg"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50/60"
                }`}
              >
                <span className="text-sm font-semibold">
                  {option.label}
                </span>
                <p className="mt-2 text-xs text-slate-600">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
      </fieldset>

      <footer className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="hidden text-xs text-slate-500 md:block">
          L&apos;assistant ajoute prompts, garde-fous et observabilité par défaut.
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-blue-400"
        >
          {loading ? "Génération en cours..." : "Générer le scénario Make IA"}
        </button>
      </footer>
    </form>
  );
}
