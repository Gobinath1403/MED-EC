
export interface PatientData {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  medicalHistory: string;
  symptoms: string[];
}

export interface PossibleCondition {
  name: string;
  confidenceScore: number;
  explanation: string;
  prevention: string[];
  dos: string[];
  donts: string[];
}

export interface Recommendation {
  lowSeverity: {
    medicineSuggestion: string;
    selfCare: string;
  };
  mediumSeverity: string;
  criticalSeverity: string;
}

export enum Severity {
    Low = 'Low',
    Medium = 'Medium',
    Critical = 'Critical'
}

export interface AnalysisResult {
  severity: Severity;
  possibleConditions: PossibleCondition[];
  recommendation: Recommendation;
}
