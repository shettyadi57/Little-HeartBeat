export interface UserProfile {
  name: string;
  age: string;
  month: string;
  region: string;
  bp: string;
  sugar: string;
}

export type RiskLevel = "Low" | "Medium" | "High";
export type ConfidenceLevel = "Low" | "Medium" | "High";

export interface AIResponse {
  intent: "risk_assessment" | "chatbot" | "planner" | "report_analysis" | "emergency" | "blog" | "symptom_analysis" | "multilingual";
  risk: RiskLevel;
  reason: string;
  steps: string[];
  diet: {
    eat: string[];
    avoid: string[];
  };
  baby: string;
  body: string;
  emotion: string;
  blog_post?: string;
  report_summary?: string;
  confidence: ConfidenceLevel;
  note: string;
  translated_response?: string;
}
