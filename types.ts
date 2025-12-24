
export interface TranslationResult {
  bash: string;
  cmd: string;
  powershell: string;
  explanation: string;
  caveats?: string;
}

export interface HistoryItem extends TranslationResult {
  id: string;
  timestamp: number;
}
