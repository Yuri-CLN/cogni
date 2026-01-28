/**
 * Supported languages for CogDebrief projects
 * Uses proper locale codes (e.g., uk-UA, de-DE) instead of language codes only
 */

export interface Language {
  code: string;
  label: string;
}

export const languages: Language[] = [
  { code: 'uk-UA', label: 'Ukrainian' },
  { code: 'de-DE', label: 'German' },
  { code: 'fr-FR', label: 'French' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'it-IT', label: 'Italian' },
  { code: 'pt-PT', label: 'Portuguese' },
  { code: 'pl-PL', label: 'Polish' },
  { code: 'ja-JP', label: 'Japanese' },
  { code: 'ko-KR', label: 'Korean' },
  { code: 'zh-CN', label: 'Chinese (Simplified)' },
  { code: 'ru-RU', label: 'Russian' },
  { code: 'en-US', label: 'English' },
];
