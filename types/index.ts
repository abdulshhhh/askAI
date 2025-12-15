// TODO: Add proper types from next-auth when configured
export interface Session {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
  accessToken?: string;
  userId?: string;
}

export interface ExplainRequest {
  articleText: string;
  imageStyle?: "diagram" | "illustration" | "minimal" | "detailed";
  generateDiagram?: boolean;
  languages?: ("tamil" | "hindi")[];
}

export interface KeyTerm {
  term: string;
  definition: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface ExplainResponse {
  success: boolean;
  simplifiedText?: string;
  images?: string[];
  diagram?: string;
  oneDriveFolder?: string;
  error?: string;
  summaryBullets?: string[];
  keyTerms?: KeyTerm[];
  quiz?: QuizQuestion[];
  relatedTopics?: string[];
  translations?: {
    tamil?: string;
    hindi?: string;
  };
}

export interface OneDriveConfig {
  clientId: string;
  clientSecret: string;
  tenantId: string;
  redirectUri: string;
}

export interface GeminiConfig {
  apiKey: string;
}
