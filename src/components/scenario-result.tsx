import type { ScenarioPlan } from "@/lib/types";

export function ScenarioResult({ plan }: { plan: ScenarioPlan }) {
  return (
    <section className="flex flex-col gap-8 rounded-3xl border border-slate-200 bg-slate-900/90 p-6 text-slate-100 shadow-2xl md:p-10">
      <header className="grid gap-3">
        <span className="text-xs uppercase tracking-[0.25em] text-blue-300">
          Scénario Make généré
        </span>
        <h2 className="text-3xl font-semibold text-white md:text-4xl">
          {plan.scenarioName}
        </h2>
        <p className="text-lg text-blue-100">{plan.tagline}</p>
        <p className="max-w-4xl text-sm leading-relaxed text-slate-200 md:text-base">
          {plan.executiveSummary}
        </p>
      </header>

      <div className="grid gap-6 rounded-2xl bg-slate-800/70 p-6 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-200">
            Trigger principal
          </span>
          <p className="text-base text-white md:text-lg">
            {plan.primaryTrigger}
          </p>
        </div>
        <div className="grid gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-200">
            Stratégie IA
          </span>
          <dl className="grid gap-3 text-sm md:text-base">
            <div className="grid gap-1">
              <dt className="font-semibold text-slate-100">Modèle cœur</dt>
              <dd className="text-slate-200">{plan.aiStrategy.coreModel}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="font-semibold text-slate-100">Préparation de la donnée</dt>
              <dd className="text-slate-200">{plan.aiStrategy.dataPreparation}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="font-semibold text-slate-100">Garde-fous</dt>
              <dd className="text-slate-200">{plan.aiStrategy.guardrails}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="font-semibold text-slate-100">Humain dans la boucle</dt>
              <dd className="text-slate-200">{plan.aiStrategy.humanInLoop}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="grid gap-4">
        <span className="text-xs uppercase tracking-[0.2em] text-blue-200">
          Phases du scénario
        </span>
        <div className="grid gap-4 md:grid-cols-3">
          {plan.phases.map((phase) => (
            <article
              key={phase.title}
              className="flex flex-col gap-3 rounded-2xl border border-slate-700 bg-slate-800/60 p-4"
            >
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {phase.title}
                </h3>
                <p className="text-xs text-slate-300">{phase.purpose}</p>
              </div>
              <ul className="flex flex-col gap-3 text-sm text-slate-200">
                {phase.modules.map((module) => (
                  <li
                    key={module.id}
                    className="rounded-xl border border-slate-700/80 bg-slate-900/40 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs uppercase tracking-[0.2em] text-blue-300">
                        {module.type}
                      </span>
                      <span className="rounded-full bg-blue-500/20 px-2 py-1 text-[11px] font-medium text-blue-100">
                        {module.tool}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-white">
                      {module.name}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {module.description}
                    </p>
                    {module.settings.length > 0 && (
                      <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
                        {module.settings.map((setting) => (
                          <li key={setting} className="leading-snug">
                            • {setting}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        <span className="text-xs uppercase tracking-[0.2em] text-blue-200">
          Data contracts & governance
        </span>
        <div className="grid gap-3 md:grid-cols-2">
          {plan.dataContracts.map((contract) => (
            <div
              key={contract.name}
              className="rounded-2xl border border-slate-700 bg-slate-900/30 p-4"
            >
              <h4 className="text-lg font-semibold text-white">
                {contract.name}
              </h4>
              <p className="text-xs text-blue-200">{contract.source}</p>
              <ul className="mt-2 space-y-1 text-xs text-slate-300">
                {contract.schema.map((field) => (
                  <li key={field}>• {field}</li>
                ))}
              </ul>
              <p className="mt-3 rounded-xl bg-slate-800/70 p-3 text-xs text-slate-200">
                {contract.qualityGates}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
          <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
            Prompt template principal
          </h4>
          <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-950/60 p-4 text-xs leading-relaxed text-slate-100">
            {plan.promptTemplate}
          </pre>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
          <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
            Pilotage & Observabilité
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-slate-200">
            {plan.monitoring.items.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
          <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
            Automatisations clés
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            {plan.automations.map((automation) => (
              <li key={automation}>• {automation}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-slate-900/30 p-4">
          <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">
            Questions ouvertes à clarifier
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            {plan.openQuestions.map((question) => (
              <li key={question}>• {question}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
