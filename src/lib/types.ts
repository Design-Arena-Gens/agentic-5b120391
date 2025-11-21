export type ComplexityLevel = "prototype" | "production" | "enterprise";

export interface ScenarioInput {
  idea: string;
  businessContext?: string;
  systems?: string[];
  goals?: string;
  complexity: ComplexityLevel;
}

export interface ScenarioModule {
  id: string;
  name: string;
  type: "trigger" | "action" | "ai" | "control" | "data" | "monitoring";
  tool: string;
  description: string;
  settings: string[];
}

export interface ScenarioPhase {
  title: string;
  purpose: string;
  modules: ScenarioModule[];
}

export interface AIComponent {
  label: string;
  description: string;
  artifacts: string[];
}

export interface ScenarioPlan {
  scenarioName: string;
  tagline: string;
  executiveSummary: string;
  primaryTrigger: string;
  aiStrategy: {
    coreModel: string;
    guardrails: string;
    dataPreparation: string;
    humanInLoop: string;
  };
  phases: ScenarioPhase[];
  dataContracts: {
    name: string;
    source: string;
    schema: string[];
    qualityGates: string;
  }[];
  monitoring: {
    title: string;
    items: string[];
  };
  promptTemplate: string;
  automations: string[];
  openQuestions: string[];
}
