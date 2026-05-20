export interface JobCriteria {
  id?: string;
  name: string; // Name of the profile
  title: string; // Job Title
  domain: string; // Industry/Specialty
  experience: string; // E.g. "3-5 years"
  skills: string; // Comma separated list of skills
  education: string; // Educational degree
  language: string; // Language expectations
  customText: string; // Special instructions/constraints
  evaluationLanguage: "Arabic" | "English";
}

export interface CandidateFile {
  id: string;
  name: string;
  size: number;
  type: string;
  base64?: string; // Prepared base64 string
  text?: string; // Text fallback if text file
  status: "idle" | "reading" | "ready" | "processing" | "success" | "failed";
  error?: string;
  evaluation?: CandidateEvaluation;
}

export interface CandidateEvaluation {
  candidateName: string;
  overallScore: number;
  experienceScore: number;
  skillsScore: number;
  educationScore: number;
  summary: string;
  pros: string[];
  cons: string[];
  recommendation: string;
  matchedSkills: string[];
  missingSkills: string[];
}

export type AppLanguage = "ar" | "en";
