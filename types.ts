export interface Source {
  title: string;
  uri: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface SearchResult {
  title: string;
  url: string;
  snippet?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isThinking?: boolean;
  sources?: Source[];
}

export interface AgentState {
  isProcessing: boolean;
  currentStep: string; // e.g., "Analyzing query...", "Searching web...", "Synthesizing..."
}

export enum ModelType {
  GEMINI_PRO = 'gemini-3-pro-preview',
  GEMINI_FLASH = 'gemini-3-flash-preview',
}