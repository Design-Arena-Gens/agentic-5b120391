import type {
  ScenarioInput,
  ScenarioModule,
  ScenarioPhase,
  ScenarioPlan,
} from "./types";
import OpenAI from "openai";

type KnowledgeDomain = {
  id: string;
  label: string;
  keywords: string[];
  trigger: string;
  aiFocus: string;
  guardrails: string;
  monitoring: string[];
  promptContext: string;
  phases: Record<
    "capture" | "automate" | "learn",
    ScenarioModule[]
  >;
  dataContracts: ScenarioPlan["dataContracts"];
  automations: string[];
};

const moduleLimits: Record<ScenarioInput["complexity"], number> = {
  prototype: 2,
  production: 3,
  enterprise: 5,
};

const baseDomains: KnowledgeDomain[] = [
  {
    id: "crm",
    label: "CRM & Sales Acceleration",
    keywords: [
      "crm",
      "salesforce",
      "hubspot",
      "pipedrive",
      "lead",
      "deal",
      "pipeline",
      "opportunity",
    ],
    trigger:
      "New lead captured via Webhook or CRM event (Salesforce / HubSpot trigger)",
    aiFocus:
      "Classify intent, enrich company context, and draft personalised outreach using conversational memory.",
    guardrails:
      "Constrain AI outputs with approved messaging snippets, enforce JSON schema for scoring, keep raw notes separate from CRM fields.",
    monitoring: [
      "Track AI qualification score vs. actual conversion using Make Data Store analytics.",
      "Send weekly summary of drift in ICP confidence to Slack automation channel.",
      "Alert RevOps if enrichment providers fail or return sparse payloads.",
    ],
    promptContext:
      "You enrich sales leads, analyse intent, and craft personalised follow-ups while keeping tone on-brand.",
    phases: {
      capture: [
        {
          id: "crm-1",
          name: "Inbound Lead Webhook",
          type: "trigger",
          tool: "Make Webhooks",
          description:
            "Receives raw lead payloads from forms, ads, or CRM events and normalises the structure.",
          settings: ["Use custom webhook module", "Validate signature tokens"],
        },
        {
          id: "crm-2",
          name: "Lead Enrichment AI",
          type: "ai",
          tool: "OpenAI GPT-4o mini",
          description:
            "Summarises firmographic signals, surfaces ICP fit, and outputs a structured JSON profile.",
          settings: [
            "Prompt: Identify buyer persona, pain points, urgency.",
            "Temperature 0.3 to keep deterministic scoring.",
          ],
        },
        {
          id: "crm-3",
          name: "Clearbit / Apollo Enrichment",
          type: "action",
          tool: "HTTP module",
          description:
            "Calls enrichment APIs when AI confidence is below 70 to fetch additional data points.",
          settings: ["Retry policy with exponential backoff"],
        },
      ],
      automate: [
        {
          id: "crm-4",
          name: "ICP Score Router",
          type: "control",
          tool: "Make Router",
          description:
            "Splits the flow based on the AI qualification score and routes to tailored playbooks.",
          settings: [
            "Route A: score ≥ 80 trigger instant SDR alert.",
            "Route B: score 50-79 send nurture email personalization.",
          ],
        },
        {
          id: "crm-5",
          name: "CRM Upsert",
          type: "action",
          tool: "Salesforce / HubSpot",
          description:
            "Creates or updates the lead with AI-generated attributes, tags, and reasoning trace.",
          settings: ["Map AI justification to custom field", "Enable dedupe"],
        },
        {
          id: "crm-6",
          name: "Personalised Email Draft",
          type: "ai",
          tool: "OpenAI GPT-4o",
          description:
            "Drafts outreach email anchored to ICP profile and prior conversations.",
          settings: [
            "Use approved tone guidelines",
            "Return markdown with CTA options",
          ],
        },
      ],
      learn: [
        {
          id: "crm-7",
          name: "Outcome Tracking",
          type: "monitoring",
          tool: "Make Data Store",
          description:
            "Persists lead decisions, AI scores, and human overrides for continuous fine-tuning.",
          settings: [
            "Persist leadId, aiScore, outcome, overrideReason",
            "Schedule nightly aggregation",
          ],
        },
        {
          id: "crm-8",
          name: "Feedback Inbox",
          type: "action",
          tool: "Slack / Microsoft Teams",
          description:
            "Collects SDR feedback via emoji or slash commands to flag misclassifications.",
          settings: ["Use interactivity payload to link to data store entry"],
        },
      ],
    },
    dataContracts: [
      {
        name: "LeadProfile_v1",
        source: "CRM / Webhook Payload",
        schema: [
          "lead_id: string",
          "company: string",
          "job_role: string",
          "intent_score: number",
          "pain_points: string[]",
          "next_action: string",
        ],
        qualityGates:
          "Reject records missing email or company domain, enforce AI score between 0-100, log anomalies to monitoring channel.",
      },
      {
        name: "OutreachPrompt_v2",
        source: "AI Prompt Registry (Make Variable)",
        schema: [
          "persona: string",
          "value_prop_bullets: string[]",
          "recent_activity: string",
          "call_to_action: string",
        ],
        qualityGates:
          "Snapshot prompt changes, require approval before production, retain rollback history.",
      },
    ],
    automations: [
      "Sync AI-qualified leads to CRM with explainable scoring.",
      "Generate on-brand outreach drafts and push to SDR inbox.",
      "Re-route low scoring leads to nurture sequences automatically.",
    ],
  },
  {
    id: "support",
    label: "Customer Support Intelligence",
    keywords: [
      "support",
      "ticket",
      "zendesk",
      "intercom",
      "helpdesk",
      "cx",
      "customer",
    ],
    trigger:
      "New support conversation ingested from Zendesk / Intercom via Make trigger.",
    aiFocus:
      "Categorise intents, detect sentiment, recommend responses, and suggest automations leveraging knowledge bases.",
    guardrails:
      "Mask PII before model calls, restrict resolution suggestions to approved macros, log all automated replies.",
    monitoring: [
      "Measure accuracy of AI categorizations against agent adjustments.",
      "Watch for escalation rates and trigger anomaly alerts when SLA breaches loom.",
      "Capture sentiment drift weekly to inform product and CX teams.",
    ],
    promptContext:
      "You are the automation strategist for a support org, matching issues to macros and generating empathetic replies.",
    phases: {
      capture: [
        {
          id: "support-1",
          name: "Ticket Intake",
          type: "trigger",
          tool: "Zendesk / Intercom",
          description:
            "Listens for new or updated tickets including transcript and metadata.",
          settings: ["Filter on channels needing automation support"],
        },
        {
          id: "support-2",
          name: "Sentiment & Intent Classification",
          type: "ai",
          tool: "OpenAI GPT-4o mini",
          description:
            "Classifies sentiment, urgency, product area, and suggests next action tags.",
          settings: ["Return JSON with {intent, urgency, macro_candidate}"],
        },
        {
          id: "support-3",
          name: "Knowledge Article Retrieval",
          type: "data",
          tool: "Supabase Vector Store",
          description:
            "Retrieves top 3 articles embeddings to ground the AI assistant response.",
          settings: ["Use hybrid search on title + embeddings"],
        },
      ],
      automate: [
        {
          id: "support-4",
          name: "Response Drafting",
          type: "ai",
          tool: "OpenAI GPT-4o",
          description:
            "Drafts empathetic response referencing KB articles and agent macros.",
          settings: [
            "Output Markdown with sections: Summary, Resolution, Next Step",
            "Tone guardrails: friendly, concise",
          ],
        },
        {
          id: "support-5",
          name: "Agent Notification Router",
          type: "control",
          tool: "Make Router",
          description:
            "Routes escalations to human agents or auto-resolves simple tickets.",
          settings: [
            "Escalate if urgency high or sentiment negative",
            "Auto-close low complexity requests with AI draft",
          ],
        },
        {
          id: "support-6",
          name: "Ticket Update",
          type: "action",
          tool: "Zendesk",
          description:
            "Applies tags, updates status, attaches AI generated response for agent review.",
          settings: ["Write reasoning trace to internal note"],
        },
      ],
      learn: [
        {
          id: "support-7",
          name: "Resolution Feedback Loop",
          type: "monitoring",
          tool: "Make Data Store",
          description:
            "Captures agent edits to AI drafts to continuously improve prompts.",
          settings: ["Diff agent reply vs AI draft", "Log to analytics sheet"],
        },
        {
          id: "support-8",
          name: "Quality Review Digest",
          type: "monitoring",
          tool: "Slack Digest",
          description:
            "Summarises weekly automation outcomes and highlights misclassifications for review.",
          settings: ["Send Monday 9am with top 5 learnings"],
        },
      ],
    },
    dataContracts: [
      {
        name: "SupportTicket_v1",
        source: "Zendesk Payload",
        schema: [
          "ticket_id: string",
          "channel: string",
          "customer_tier: string",
          "intent: string",
          "sentiment: string",
          "knowledge_refs: string[]",
        ],
        qualityGates:
          "Drop tickets lacking locale or product tags, enforce allowed intents list, mask emails before storing context.",
      },
      {
        name: "AIResolutionTrace_v1",
        source: "AI Draft Output",
        schema: [
          "response_md: string",
          "confidence: number",
          "guardrail_flags: string[]",
          "agent_delta: string",
        ],
        qualityGates:
          "Reject drafts with hallucination flags, keep confidence above 0.55 before auto-resolution.",
      },
    ],
    automations: [
      "Auto-triage tickets by urgency and route to the right squad.",
      "Draft empathetic responses grounded in knowledge base snippets.",
      "Track agent overrides to continuously improve AI accuracy.",
    ],
  },
  {
    id: "marketing",
    label: "Marketing & Content Ops",
    keywords: [
      "marketing",
      "campaign",
      "ad",
      "content",
      "social",
      "newsletter",
      "mailchimp",
      "hubspot marketing",
    ],
    trigger:
      "Editorial brief submitted via Notion form or Google Sheet row (Make trigger).",
    aiFocus:
      "Generate multi-channel content, align messaging to personas, and schedule assets automatically.",
    guardrails:
      "Enforce brand-approved phrasing library, keep tone per persona, gate content through compliance approval queue.",
    monitoring: [
      "Monitor engagement metrics vs. AI predictions per channel.",
      "Alert if publishing cadence deviates from campaign plan.",
      "Review compliance feedback on generated assets weekly.",
    ],
    promptContext:
      "You are a creative operations AI that expands briefs into ready-to-launch marketing assets.",
    phases: {
      capture: [
        {
          id: "mkt-1",
          name: "Brief Intake",
          type: "trigger",
          tool: "Google Forms / Sheets",
          description:
            "Captures campaign brief including persona, goal, CTA, and assets requested.",
          settings: ["Normalize blank fields with defaults"],
        },
        {
          id: "mkt-2",
          name: "Persona Insight Retrieval",
          type: "data",
          tool: "Supabase Table / Airtable",
          description:
            "Fetches persona research, tone guidelines, and past top-performing assets.",
          settings: ["Filter by persona and funnel stage"],
        },
        {
          id: "mkt-3",
          name: "Creative Angle Ideation",
          type: "ai",
          tool: "OpenAI GPT-4o",
          description:
            "Generates 3 creative directions with messaging pillars tailored to the persona.",
          settings: ["Return JSON with {hook, key_points, supporting_assets}"],
        },
      ],
      automate: [
        {
          id: "mkt-4",
          name: "Asset Generation",
          type: "ai",
          tool: "OpenAI GPT-4o / DALL·E",
          description:
            "Produces copy for email, LinkedIn, and landing page plus prompts for imagery.",
          settings: ["Use chain-of-thought hidden from final output", "Tone guardrails"],
        },
        {
          id: "mkt-5",
          name: "Review & Approval Board",
          type: "control",
          tool: "Make Approval module",
          description:
            "Routes generated assets to marketing lead for quick approve / reject with comments.",
          settings: ["SLA 6h reminder if pending approval", "Auto-publish on approval"],
        },
        {
          id: "mkt-6",
          name: "Channel Scheduler",
          type: "action",
          tool: "Buffer / HubSpot",
          description:
            "Schedules approved assets across channels with tracking parameters.",
          settings: ["Apply UTM builder", "Batch schedule by persona"],
        },
      ],
      learn: [
        {
          id: "mkt-7",
          name: "Engagement Analytics Loop",
          type: "monitoring",
          tool: "Looker Studio / Google Sheets",
          description:
            "Aggregates performance metrics and feeds them back to update AI prompt weighting.",
          settings: ["Refresh daily", "Keep rolling 4-week averages"],
        },
        {
          id: "mkt-8",
          name: "Prompt Library Manager",
          type: "data",
          tool: "Supabase Table",
          description:
            "Maintains approved prompt templates with version control and auto-notifies stakeholders on changes.",
          settings: ["Enforce version increment workflow"],
        },
      ],
    },
    dataContracts: [
      {
        name: "CampaignBrief_v1",
        source: "Marketing Form",
        schema: [
          "campaign_id: string",
          "persona: string",
          "primary_goal: string",
          "assets_requested: string[]",
          "deadline: date",
        ],
        qualityGates:
          "Ensure persona exists in library, validate deadline within 90 days, auto-correct missing goals.",
      },
      {
        name: "AssetOutput_v1",
        source: "AI Generated Copy",
        schema: [
          "channel: string",
          "copy_md: string",
          "cta: string",
          "visual_prompt: string",
          "brand_safety_score: number",
        ],
        qualityGates:
          "Score must be ≥ 0.75, run language blacklist check, attach moderation evidence.",
      },
    ],
    automations: [
      "Expand campaign briefs into multichannel content packages instantly.",
      "Route AI-generated assets through approval queues with SLA tracking.",
      "Continuously adapt prompts based on channel performance feedback.",
    ],
  },
];

const fallbackDomain: KnowledgeDomain = {
  id: "ops",
  label: "Operations Orchestration",
  keywords: [],
  trigger:
    "Event triggered from webhook, database change, or schedule depending on the operational process.",
  aiFocus:
    "Structure messy inputs, detect anomalies, and recommend next best actions across operational systems.",
  guardrails:
    "Require human confirmation for high-risk actions, log all AI-generated decisions, and keep audit history immutable.",
  monitoring: [
    "Track automation success vs. manual fallback rate weekly.",
    "Alert when AI confidence drops below thresholds or unusual volume spikes occur.",
    "Review exception backlog every 24 hours to refine guardrails.",
  ],
  promptContext:
    "You architect operational workflows that blend automation and AI reasoning to eliminate manual busywork.",
  phases: {
    capture: [
      {
        id: "ops-1",
        name: "Universal Intake",
        type: "trigger",
        tool: "Make Webhooks / Schedule",
        description:
          "Captures operational events from forms, CRMs, ERPs, or manual triggers.",
        settings: ["Use routing key to identify process type"],
      },
      {
        id: "ops-2",
        name: "Context Normaliser",
        type: "ai",
        tool: "OpenAI GPT-4o mini",
        description:
          "Structures free-form text into a canonical JSON envelope and tags priority level.",
        settings: ["Apply strict JSON schema", "Temperature 0.2"],
      },
    ],
    automate: [
      {
        id: "ops-3",
        name: "Decision Engine",
        type: "control",
        tool: "Make Router",
        description:
          "Routes tasks to the right system or human queue based on AI recommendations.",
        settings: ["Maintain reason codes for auditability"],
      },
      {
        id: "ops-4",
        name: "System Sync",
        type: "action",
        tool: "HTTP / Database",
        description:
          "Updates downstream systems with structured payloads or triggers third-party APIs.",
        settings: ["Enable retries", "Log responses centrally"],
      },
    ],
    learn: [
      {
        id: "ops-5",
        name: "Insight Loop",
        type: "monitoring",
        tool: "Data Store",
        description:
          "Captures outcomes and exceptions to refine automation logic and prompts.",
        settings: ["Generate weekly retrospectives automatically"],
      },
    ],
  },
  dataContracts: [
    {
      name: "ProcessEnvelope_v1",
      source: "Unified Intake",
      schema: [
        "process_type: string",
        "priority: string",
        "payload: object",
        "ai_confidence: number",
      ],
      qualityGates:
        "Reject payloads missing process_type, clamp confidence values, require audit trace id.",
    },
  ],
  automations: [
    "Centralise process intake and unify routing rules.",
    "Let AI recommend next actions while keeping humans in the loop for edge cases.",
    "Continuously learn from resolved tasks to boost automation coverage.",
  ],
};

const openaiClient =
  process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.length > 0
    ? new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      })
    : null;

type OpenAIResponse = Awaited<
  ReturnType<OpenAI["responses"]["create"]>
>;

function extractOutputText(response: OpenAIResponse): string {
  if (
    "output_text" in response &&
    typeof response.output_text === "string"
  ) {
    return response.output_text;
  }

  if (
    "output" in response &&
    Array.isArray((response as { output?: unknown }).output)
  ) {
    const casted = response as {
      output?: Array<{
        content?: unknown;
      }>;
    };

    for (const item of casted.output ?? []) {
      if (
        item &&
        typeof item === "object" &&
        "content" in item &&
        Array.isArray((item as { content?: unknown }).content)
      ) {
        const contentArray = (item as { content?: Array<unknown> })
          .content ?? [];

        for (const chunk of contentArray) {
          if (
            chunk &&
            typeof chunk === "object" &&
            "type" in chunk &&
            (chunk as { type?: string }).type === "output_text" &&
            "text" in chunk
          ) {
            return (chunk as { text?: string }).text ?? "";
          }
        }
      }
    }
  }

  return "";
}

function normaliseTextSegments(values: (string | undefined)[]): string[] {
  return values
    .filter(Boolean)
    .flatMap((value) =>
      value
        ?.toLowerCase()
        .split(/[^a-z0-9&+]+/)
        .filter(Boolean) ?? []
    );
}

function selectDomains(input: ScenarioInput): KnowledgeDomain[] {
  const tokens = new Set(
    normaliseTextSegments([
      input.idea,
      input.businessContext,
      input.systems?.join(" "),
      input.goals,
    ])
  );

  const domains = baseDomains.filter((domain) =>
    domain.keywords.some((keyword) => tokens.has(keyword))
  );

  if (domains.length > 0) {
    return domains;
  }

  if (input.systems && input.systems.length > 0) {
    const heuristicMatch = baseDomains.find((domain) =>
      input.systems?.some((system) =>
        domain.keywords.some((keyword) =>
          system.toLowerCase().includes(keyword)
        )
      )
    );
    if (heuristicMatch) {
      return [heuristicMatch];
    }
  }

  return [fallbackDomain];
}

function dedupeById(modules: ScenarioModule[]): ScenarioModule[] {
  const seen = new Set<string>();
  const result: ScenarioModule[] = [];
  modules.forEach((module) => {
    if (!seen.has(module.id)) {
      seen.add(module.id);
      result.push(module);
    }
  });
  return result;
}

function buildPhases(
  domains: KnowledgeDomain[],
  complexity: ScenarioInput["complexity"]
): ScenarioPhase[] {
  const phases: Record<
    "capture" | "automate" | "learn",
    ScenarioPhase
  > = {
    capture: {
      title: "Capture & Understand",
      purpose:
        "Collect raw signals, ground the context, and let AI understand the intent before the scenario branches.",
      modules: [],
    },
    automate: {
      title: "Orchestrate & Act",
      purpose:
        "Blend Make modules, AI reasoning, and routing logic to deliver the right action at the right time.",
      modules: [],
    },
    learn: {
      title: "Learn & Optimise",
      purpose:
        "Close the loop with feedback, monitoring, and prompt iterations so the automation matures.",
      modules: [],
    },
  };

  domains.forEach((domain) => {
    (["capture", "automate", "learn"] as const).forEach((phaseKey) => {
      phases[phaseKey].modules.push(...domain.phases[phaseKey]);
    });
  });

  const limit = moduleLimits[complexity];

  return (["capture", "automate", "learn"] as const).map((key, phaseIndex) => {
    const uniqueModules = dedupeById(phases[key].modules);
    const limitedModules =
      limit >= uniqueModules.length
        ? uniqueModules
        : uniqueModules.slice(0, limit);

    const modulesWithIds = limitedModules.map((module, moduleIndex) => ({
      ...module,
      id: `${module.id}-${phaseIndex}${moduleIndex}`,
    }));

    return {
      ...phases[key],
      modules: modulesWithIds,
    };
  });
}

function composePromptTemplate(
  domains: KnowledgeDomain[],
  input: ScenarioInput
): string {
  const domainContext = domains
    .map((domain) => `- Domain: ${domain.label}`)
    .join("\n");

  return `You are an automation architect building a Make scenario with native AI capabilities.

Context:
${domainContext}
- Business context: ${input.businessContext || "Not provided"}
- Automation goals: ${input.goals || "Not provided"}

Instructions:
1. Analyse the inbound event described in {{incoming_payload}}.
2. Produce a JSON response with:
   - "decision": enum("auto_resolve", "route_to_human", "collect_more_data")
   - "actions": array of actionable next steps referencing Make modules
   - "explanation": rationale referencing data points
3. Maintain tone: confident, pragmatic, French where needed.
4. Never hallucinate systems that are not configured.

{{additional_notes}}`;
}

async function enrichWithOpenAI(
  plan: ScenarioPlan,
  input: ScenarioInput,
  domains: KnowledgeDomain[]
): Promise<ScenarioPlan> {
  if (!openaiClient) {
    return plan;
  }

  try {
    const response = await openaiClient.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: "You are a senior automation architect. Craft sharp executive messaging in French when possible.",
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Idée: ${input.idea}
Contexte: ${input.businessContext ?? "Non fourni"}
Objectifs: ${input.goals ?? "Non fournis"}
Complexité ciblée: ${input.complexity}
Domaines détectés: ${domains.map((d) => d.label).join(", ")}

Plan actuel:
Nom: ${plan.scenarioName}
Tagline actuelle: ${plan.tagline}
Résumé: ${plan.executiveSummary}
Déclencheur: ${plan.primaryTrigger}

Peux-tu reformuler la tagline (max 12 mots) et le résumé exécutif (max 3 phrases) en amplifiant la valeur business ?`,
            },
          ],
        },
      ],
      max_output_tokens: 600,
    });

    const text = extractOutputText(response);

    if (!text) {
      return plan;
    }

    const taglineMatch = text.match(/Tagline\s*:\s*(.+)/i);
    const summaryMatch = text.match(
      /Résumé(?: exécutif)?\s*:\s*([\s\S]+)/i
    );

    const cleanedSummary = summaryMatch
      ? summaryMatch[1].trim()
      : text.replace(taglineMatch?.[0] ?? "", "").trim();

    return {
      ...plan,
      tagline: taglineMatch
        ? taglineMatch[1].trim()
        : plan.tagline,
      executiveSummary:
        cleanedSummary.length > 0
          ? cleanedSummary
          : plan.executiveSummary,
    };
  } catch (error) {
    console.error("OpenAI enrichment failed", error);
    return plan;
  }
}

export async function generateScenario(
  rawInput: ScenarioInput
): Promise<ScenarioPlan> {
  const idea = rawInput.idea.trim();
  const businessContext = rawInput.businessContext?.trim();
  const goals = rawInput.goals?.trim();
  const systems =
    rawInput.systems?.map((system) => system.trim()).filter(Boolean) ?? [];

  const input: ScenarioInput = {
    idea,
    businessContext,
    goals,
    systems,
    complexity: rawInput.complexity,
  };

  const domains = selectDomains(input);

  const primaryDomain = domains[0] ?? fallbackDomain;

  const plan: ScenarioPlan = {
    scenarioName: `Make x IA — ${primaryDomain.label}`,
    tagline:
      "Scénario Make boosté par l'IA pour orchestrer vos flux métier.",
    executiveSummary: `Ce scénario tire parti de Make et de l'IA générative pour transformer l'idée suivante en automatisation concrète : "${idea}". Il capture le signal au bon moment, enrichit la donnée grâce au raisonnement de l'IA, puis orchestre les meilleures actions dans vos outils métier. La boucle d'apprentissage garde l'automatisation fiable et évolutive.`,
    primaryTrigger: primaryDomain.trigger,
    aiStrategy: {
      coreModel:
        rawInput.complexity === "enterprise"
          ? "OpenAI GPT-4o + vector grounding (Supabase)"
          : "OpenAI GPT-4o mini / Llama Guard fallback",
      guardrails: primaryDomain.guardrails,
      dataPreparation:
        domains
          .map((domain) => domain.aiFocus)
          .join(" ") ||
        "Nettoyer, structurer et contextualiser les données avant chaque appel IA.",
      humanInLoop:
        rawInput.complexity === "prototype"
          ? "Validation manuelle sur les décisions critiques via Slack ou email."
          : "Matrice d'approbation avec notifications ciblées et capture des overrides pour entraîner l'IA.",
    },
    phases: buildPhases(domains, input.complexity),
    dataContracts: domains.flatMap((domain) => domain.dataContracts),
    monitoring: {
      title: "Pilotage & Observabilité",
      items: Array.from(
        new Set(domains.flatMap((domain) => domain.monitoring))
      ),
    },
    promptTemplate: composePromptTemplate(domains, input),
    automations: Array.from(
      new Set(domains.flatMap((domain) => domain.automations))
    ),
    openQuestions: [
      "Quels seuils de confiance nécessitent une validation humaine systématique ?",
      "Quelles sources de données supplémentaires pourraient améliorer le raisonnement de l'IA ?",
      "Comment mesurer l'impact business (temps gagné, satisfaction client, revenus) pour piloter l'évolution du scénario ?",
    ],
  };

  return enrichWithOpenAI(plan, input, domains);
}
