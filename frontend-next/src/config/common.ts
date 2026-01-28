import { ISO_3166_COUNTRIES } from './iso/countries';
import { ISO_639_LANGUAGES } from './iso/languages';
import { ISO_15924_SCRIPTS } from './iso/scripts';

// Export the ISO standard constants for backwards compatibility
export const LANGUAGES = ISO_639_LANGUAGES;
export const COUNTRIES = ISO_3166_COUNTRIES;
export const SCRIPTS = ISO_15924_SCRIPTS;

export const METHODOLOGIES = [
  {
    value: 'methodology_basic',
    code: 'BASIC',
    tier: 'Basic',
    label: 'Single Forward Translation',
    description:
      'Typical Use: Low-risk, internal-use documents.\nExamples:\n• Investigator meeting slides\n• Internal training materials\n• SOP summaries for internal staff',
  },
  {
    value: 'methodology_tier1',
    code: 'TIER1',
    tier: 'Tier 1',
    label: 'Single Forward Translation with Certificate',
    description:
      'Typical Use: Documents submitted to regulatory bodies where certification is required but risk is lower.\nExamples:\n• Certificates of translation for IRB/EC submission\n• Investigator brochures (non-patient-facing portions)\n• Informed consent forms (sometimes, in low-risk studies or local submissions)',
  },
  {
    value: 'methodology_tier2',
    code: 'TIER2',
    tier: 'Tier 2',
    label: 'Single Forward Translation with Review and Certificate',
    description:
      'Typical Use: Patient-facing or regulatory-sensitive documents requiring quality assurance.\nExamples:\n• Patient information sheets\n• Informed consent forms (ICFs) for low/medium complexity studies\n• Clinical trial agreements (where accuracy is legally binding)\n• COA manuals, rating instructions, etc.',
  },
  {
    value: 'methodology_tier3',
    code: 'TIER3',
    tier: 'Tier 3',
    label: 'Reconciled 2x Translations, Review and Certificate',
    description:
      'Typical Use: High-risk, high-visibility patient or regulatory documents where accuracy is crucial.\nExamples:\n• Core patient-facing materials (ICFs, adaptations of COA/eCOA measures for same language different country where neither cognitive debriefing nor clinician review is needed: PROs, ObsROs, PerfOs)\n• COA/eCOA updates of existing validated versions for same language different country\n• Ethics committee/IRB documents\n• Regulatory submissions (e.g., for FDA/EMA if translations are required)',
  },
  {
    value: 'methodology_tier4',
    code: 'TIER4',
    tier: 'Tier 4',
    label: '1x Translation with Backwards Resolution, Review and Certificate',
    description:
      'Typical Use: Validation of meaning-critical clinical outcome instruments (COAs).\nExamples:\n• COA/eCOA updates and adaptations of existing validated versions for languages other than English: ClinROs, PROs, ObsROs, PerfOs\n• Diaries and scales used for efficacy endpoints',
  },
  {
    value: 'methodology_tier5',
    code: 'TIER5',
    tier: 'Tier 5',
    label: 'Reconciled 2x Translations with Backwards Resolution, Review and Certificate',
    description:
      'Typical Use: Gold standard for regulatory acceptance of linguistic validation of clinical trial instruments.\nExamples:\n• Health-related quality of life questionnaires (HRQoL)\n• COAs/eCOAs submitted to regulators\n• PROs used in pivotal trials',
  },
  {
    value: 'methodology_custom',
    code: 'CUSTOM',
    tier: 'Custom',
    label: 'Custom',
    description:
      'Typical Use: Tailored workflows depending on sponsor or regulatory requirements.\nExamples:\n• Hybrid approaches (e.g., forward translation + cognitive debriefing interviews with patients)\n• Country-specific adaptations (e.g., cultural validation for PROs)',
  },
];

export const METHODOLOGY_COMPONENTS = [
  {
    value: 'forward',
    label: 'Forward Translation',
    description: 'Translation from source to target language',
  },
  {
    value: 'reconciliation',
    label: 'Reconciliation',
    description: 'Resolution of differences between multiple translations',
  },
  {
    value: 'backwards',
    label: 'Backwards Translation',
    description: 'Translation back to the source language for verification',
  },
  {
    value: 'resolution',
    label: 'Backwards Resolution',
    description: 'Resolution of issues identified in backwards translation',
  },
  {
    value: 'review',
    label: 'Review',
    description: 'Quality review of the translated content',
  },
  {
    value: 'certificate',
    label: 'Certificate',
    description: 'Official certification of the translation quality',
  },
];

// Utility functions for methodology management
export const getMethodologyByCode = (code: string) => {
  return METHODOLOGIES.find((m) => m.code === code);
};

export const getMethodologyByValue = (value: string) => {
  return METHODOLOGIES.find((m) => m.value === value);
};

export const getMethodologyByTier = (tier: string) => {
  return METHODOLOGIES.find((m) => m.tier === tier);
};

export const isCustomMethodology = (value: string) => {
  return value === 'methodology_custom';
};

// Helper function to format methodology options for dropdown display
export const getFormattedMethodologyOptions = () => {
  return METHODOLOGIES.map((methodology) => ({
    value: methodology.value,
    label: methodology.label, // Use full label like "Single Forward Translation with Certificate"
    tier: methodology.tier,
    description: methodology.description,
    code: methodology.code,
    // For dropdown display: show label as main label, description as subtitle
    displayLabel: methodology.label,
    displayDescription: methodology.description,
  }));
};

// TypeScript types for methodology system
export interface Methodology {
  value: string;
  code: string;
  tier: string;
  label: string;
  description: string;
}

export interface MethodologyComponent {
  value: string;
  label: string;
  description: string;
}

export type MethodologyTier =
  | 'Basic'
  | 'Tier 1'
  | 'Tier 2'
  | 'Tier 3'
  | 'Tier 4'
  | 'Tier 5'
  | 'Custom';

export type MethodologyCode = 'BASIC' | 'TIER1' | 'TIER2' | 'TIER3' | 'TIER4' | 'TIER5' | 'CUSTOM';

export type MethodologyComponentValue =
  | 'forward'
  | 'review'
  | 'reconciliation'
  | 'resolution'
  | 'backwards'
  | 'certificate';

export interface FormattedMethodologyOption {
  value: string;
  label: string;
  description: string;
  code: string;
  displayLabel: string;
  displayDescription: string;
}

export const CONTENT_TYPES = [
  'Protocol',
  'ICF',
  'Questionnaire/ ePRO',
  'Labeling',
  'Marketing',
  'Regulatory',
  'Other',
];

export const SUPPORTED_FILE_EXTENSIONS = [
  'DOCX',
  'XLSX',
  'PPTX',
  'PDF',
  'INDD',
  'TXT',
  'XML',
  'JSON',
  'HTML',
];

export const ACCEPTED_FILE_TYPES = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  pdf: 'application/pdf',
  indd: 'application/x-indesign',
  txt: 'text/plain',
  xml: 'application/xml',
  json: 'application/json',
  html: ['text/html', '.html', '.htm'],
};

export const PRESET_LOCALES = {
  'en-GB': { language: 'en', country: 'GB', script: 'Latn', name: 'English (United Kingdom)' },
  'en-US': { language: 'en', country: 'US', script: 'Latn', name: 'English (United States)' },
  'en-CA': { language: 'en', country: 'CA', script: 'Latn', name: 'English (Canada)' },
  'en-AU': { language: 'en', country: 'AU', script: 'Latn', name: 'English (Australia)' },
  'fr-FR': { language: 'fr', country: 'FR', script: 'Latn', name: 'French (France)' },
  'de-DE': { language: 'de', country: 'DE', script: 'Latn', name: 'German (Germany)' },
  'it-IT': { language: 'it', country: 'IT', script: 'Latn', name: 'Italian (Italy)' },
  'es-ES': { language: 'es', country: 'ES', script: 'Latn', name: 'Spanish (Spain)' },
  'zh-CN': { language: 'zh', country: 'CN', script: 'Hans', name: 'Chinese‑Simplified' },
  'ar-AE': { language: 'ar', country: 'AE', script: 'Arab', name: 'Arabic (United Arab Emirates)' },
  'pt-PT': { language: 'pt', country: 'PT', script: 'Latn', name: 'Portuguese (Portugal)' },
  'nl-NL': { language: 'nl', country: 'NL', script: 'Latn', name: 'Dutch (Netherlands)' },
  'pl-PL': { language: 'pl', country: 'PL', script: 'Latn', name: 'Polish (Poland)' },
  'cs-CZ': { language: 'cs', country: 'CZ', script: 'Latn', name: 'Czech (Czech Republic)' },
  'hu-HU': { language: 'hu', country: 'HU', script: 'Latn', name: 'Hungarian (Hungary)' },
  'ro-RO': { language: 'ro', country: 'RO', script: 'Latn', name: 'Romanian (Romania)' },
  'bg-BG': { language: 'bg', country: 'BG', script: 'Cyrl', name: 'Bulgarian (Bulgaria)' },
  'sv-SE': { language: 'sv', country: 'SE', script: 'Latn', name: 'Swedish (Sweden)' },
  'no-NO': { language: 'no', country: 'NO', script: 'Latn', name: 'Norwegian (Norway)' },
  'da-DK': { language: 'da', country: 'DK', script: 'Latn', name: 'Danish (Denmark)' },
  'fi-FI': { language: 'fi', country: 'FI', script: 'Latn', name: 'Finnish (Finland)' },
  'el-GR': { language: 'el', country: 'GR', script: 'Grek', name: 'Greek (Greece)' },
  'sk-SK': { language: 'sk', country: 'SK', script: 'Latn', name: 'Slovak (Slovakia)' },
  'sl-SI': { language: 'sl', country: 'SI', script: 'Latn', name: 'Slovenian (Slovenia)' },
  'hr-HR': { language: 'hr', country: 'HR', script: 'Latn', name: 'Croatian (Croatia)' },
  'et-EE': { language: 'et', country: 'EE', script: 'Latn', name: 'Estonian (Estonia)' },
  'lv-LV': { language: 'lv', country: 'LV', script: 'Latn', name: 'Latvian (Latvia)' },
  'lt-LT': { language: 'lt', country: 'LT', script: 'Latn', name: 'Lithuanian (Lithuania)' },
  'ga-IE': { language: 'ga', country: 'IE', script: 'Latn', name: 'Irish (Ireland)' },
  'mt-MT': { language: 'mt', country: 'MT', script: 'Latn', name: 'Maltese (Malta)' },
  'is-IS': { language: 'is', country: 'IS', script: 'Latn', name: 'Icelandic (Iceland)' },
  'zh-TW': { language: 'zh', country: 'TW', script: 'Hant', name: 'Chinese‑Traditional' },
};
