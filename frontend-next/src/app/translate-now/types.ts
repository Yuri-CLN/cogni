export type TaskType = 'convert' | 'import' | 'translation';

export type TaskStatus = 'pending' | 'running' | 'complete' | 'failed';

export interface OutputArtifact {
  id: string;
  name: string;
  type: 'document' | 'layout' | 'content';
  url?: string;
}

export interface OutputPackage {
  id: string;
  runAt: string; // ISO timestamp
  artifacts: OutputArtifact[];
}

export interface TranslateNowTask {
  id: string;
  type: TaskType;
  parentTaskId: string | null; // null = direct from file
  status: TaskStatus;
  lastOutputTimestamp: string | null;
  outputPackages: OutputPackage[];
  // Convert-specific (OCR for pdf/images)
  ocrEngineModel?: string;
  humanInTheLoop: boolean;
  // Import-specific
  targetFileFormat?: 'markdown' | 'html';
  // Translation-specific
  targetLanguage?: string;
  engines?: string[];
  isRunning?: boolean;
}

export interface TranslateNowFile {
  id: string;
  name: string;
  file: File;
  tasks: TranslateNowTask[];
  wordCount: number | null;
  fileType: string;
  ocrRequired: boolean;
  language: string;
}
