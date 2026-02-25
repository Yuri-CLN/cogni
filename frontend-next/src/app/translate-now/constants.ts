// Supported file formats per spec:
// a. docx / xlsx / pptx
// b. html / json / xml / txt / md
// c. pdf / jpeg+ (all image files)

export const IMPORT_FORMATS_DOC = ['docx', 'xlsx', 'pptx'] as const;
export const IMPORT_FORMATS_TEXT = ['html', 'json', 'xml', 'txt', 'md'] as const;
export const IMPORT_FORMATS_PDF_IMG = ['pdf'] as const;
export const IMAGE_EXTENSIONS = [
  'jpg',
  'jpeg',
  'png',
  'gif',
  'webp',
  'tiff',
  'bmp',
  'ico',
  'svg',
] as const;

export const ALL_SUPPORTED_EXTENSIONS = [
  ...IMPORT_FORMATS_DOC,
  ...IMPORT_FORMATS_TEXT,
  ...IMPORT_FORMATS_PDF_IMG,
  ...IMAGE_EXTENSIONS,
] as const;

export const ACCEPTED_TYPES = [
  '.docx',
  '.xlsx',
  '.pptx',
  '.html',
  '.json',
  '.xml',
  '.txt',
  '.md',
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
  '.tiff',
  '.bmp',
  '.ico',
  '.svg',
] as const;

export function needsOcr(ext: string): boolean {
  const e = ext.toLowerCase();
  return e === 'pdf' || IMAGE_EXTENSIONS.includes(e as (typeof IMAGE_EXTENSIONS)[number]);
}

export const OCR_ENGINE_MODELS = [
  { value: 'azure-doc-intelligence', label: 'Azure Document Intelligence' },
  { value: 'mistral', label: 'Mistral' },
  { value: 'tesseract', label: 'Tesseract OCR' },
] as const;

export const IMPORT_TARGET_FORMATS = [
  { value: 'markdown', label: 'Markdown' },
  { value: 'html', label: 'HTML' },
] as const;

export const TRANSLATION_ENGINES = [
  { value: 'gpt-4', label: 'GPT-4' },
  { value: 'gpt-4o', label: 'GPT-4o' },
  { value: 'claude-3-opus', label: 'Claude 3 Opus' },
  { value: 'claude-3-sonnet', label: 'Claude 3 Sonnet' },
  { value: 'deepL', label: 'DeepL' },
  { value: 'google', label: 'Google Translate' },
] as const;
