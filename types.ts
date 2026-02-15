
export interface DreamAnalysis {
  memePrompt: string;
  memeTopText: string;
  memeBottomText: string;
  videoPrompt: string;
}

export interface GenerationResult {
  memeUrl: string;
  videoUrl: string | null;
  analysis: DreamAnalysis;
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  GENERATING_MEME = 'GENERATING_MEME',
  GENERATING_VIDEO = 'GENERATING_VIDEO',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

declare global {
  /* Define the AIStudio interface to ensure it is available and correctly typed */
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  /* Use the existing AIStudio type for the aistudio property on Window to avoid conflicts.
     Adding readonly to match typical environment-injected property modifiers. */
  interface Window {
    readonly aistudio: AIStudio;
  }
}
