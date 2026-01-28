import {
  COUNTRIES,
  getMethodologyByCode,
  getMethodologyByValue,
  LANGUAGES,
  SCRIPTS,
} from '@/config/common';

export const getMethodologyDescription = (
  methodology: string | { value?: string; code?: string },
) => {
  // Handle both string value and object with value/code
  let methodologyValue: string | undefined;

  if (typeof methodology === 'string') {
    methodologyValue = methodology;
  } else if (methodology?.value) {
    methodologyValue = methodology.value;
  } else if (methodology?.code) {
    // If we have a code, find the methodology by code
    const method = getMethodologyByCode(methodology.code);
    if (method) {
      return method.description;
    }
  }

  // Find methodology by value
  if (methodologyValue) {
    const method = getMethodologyByValue(methodologyValue);
    if (method) {
      return method.description;
    }
  }

  return '';
};

export const getMethodologyLabel = (
  methodology: string | { value?: string; code?: string; name?: string },
) => {
  // Handle both string value and object with value/code/name
  let methodologyValue: string | undefined;

  if (typeof methodology === 'string') {
    methodologyValue = methodology;
  } else if (methodology?.value) {
    methodologyValue = methodology.value;
  } else if (methodology?.code) {
    // If we have a code, find the methodology by code
    const method = getMethodologyByCode(methodology.code);
    if (method) {
      return method.label;
    }
  } else if (methodology?.name) {
    // Fallback to existing name if present
    return methodology.name;
  }

  // Find methodology by value
  if (methodologyValue) {
    const method = getMethodologyByValue(methodologyValue);
    if (method) {
      return method.label;
    }
  }

  return 'Unknown Methodology';
};

const getFileTypeIconPath = (extension?: string) => {
  switch (extension?.toLowerCase()) {
    case 'pdf':
      return '/cogdebrief/filetypes/048-pdf.svg';
    case 'doc':
      return '/cogdebrief/filetypes/018-doc.svg';
    case 'docx':
      return '/cogdebrief/filetypes/019-docx.svg';
    case 'xls':
      return '/cogdebrief/filetypes/067-xls.svg';
    case 'xlsx':
      return '/cogdebrief/filetypes/068-xlsx.svg';
    case 'ppt':
      return '/cogdebrief/filetypes/051-ppt.svg';
    case 'pptx':
      return '/cogdebrief/filetypes/052-pptx.svg';
    case 'indd':
      return '/cogdebrief/filetypes/029-indd.svg';
    case 'jpg':
      return '/cogdebrief/filetypes/034-jpg.svg';
    case 'jpeg':
      return '/cogdebrief/filetypes/033-jpeg.svg';
    case 'png':
      return '/cogdebrief/filetypes/050-png.svg';
    case 'gif':
      return '/cogdebrief/filetypes/026-gif.svg';
    case 'svg':
      return '/cogdebrief/filetypes/059-svg.svg';
    case 'txt':
      return '/cogdebrief/filetypes/063-txt.svg';
    case 'rtf':
      return '/cogdebrief/filetypes/056-rtf.svg';
    case 'csv':
      return '/cogdebrief/filetypes/013-csv.svg';
    case 'xml':
      return '/cogdebrief/filetypes/069-xml.svg';
    case 'json':
      return '/cogdebrief/filetypes/071-json.svg';
    case 'html':
      return '/cogdebrief/filetypes/027-html.svg';
    case 'css':
      return '/cogdebrief/filetypes/011-css.svg';
    case 'js':
      return '/cogdebrief/filetypes/035-js.svg';
    case 'zip':
      return '/cogdebrief/filetypes/070-zip.svg';
    case '7z':
      return '/cogdebrief/filetypes/001-7z.svg';
    case 'rar':
      return '/cogdebrief/filetypes/054-rar.svg';
    case 'mp3':
      return '/cogdebrief/filetypes/041-mp3.svg';
    case 'mp4':
      return '/cogdebrief/filetypes/042-mp4.svg';
    case 'avi':
      return '/cogdebrief/filetypes/005-avi.svg';
    case 'mov':
      return '/cogdebrief/filetypes/040-mov.svg';
    case 'wav':
      return '/cogdebrief/filetypes/065-wav.svg';
    case 'flac':
      return '/cogdebrief/filetypes/025-flac.svg';
    default:
      return '/cogdebrief/filetypes/072-other.svg';
  }
};

export const getFileTypeIcon = (filename: string, size: number = 64) => {
  const extension = filename.toLowerCase().split('.').pop();
  const iconPath = getFileTypeIconPath(extension);

  return (
    <img
      src={iconPath}
      alt={`${extension} file`}
      width={size}
      height={size}
      style={{ flexShrink: 0 }}
    />
  );
};

const getContentTypeIconPath = (contentType?: string) => {
  switch (contentType?.toLowerCase()) {
    case 'document':
    case 'legal':
    case 'technical':
      return '/cogdebrief/filetypes/019-docx.svg'; // Use Word doc icon for documents
    case 'marketing':
    case 'creative':
      return '/cogdebrief/filetypes/029-indd.svg'; // Use InDesign icon for creative content
    case 'financial':
    case 'business':
      return '/cogdebrief/filetypes/068-xlsx.svg'; // Use Excel icon for financial content
    case 'presentation':
    case 'training':
      return '/cogdebrief/filetypes/052-pptx.svg'; // Use PowerPoint icon for presentations
    default:
      return '/cogdebrief/filetypes/072-other.svg'; // Generic file icon
  }
};

export const getContentTypeIcon = (contentType: string, size: number = 64) => {
  const iconPath = getContentTypeIconPath(contentType);

  return (
    <img
      src={iconPath}
      alt={`${contentType} content`}
      width={size}
      height={size}
      style={{ flexShrink: 0 }}
    />
  );
};

export const formatCustomLocale = (locale: unknown): string => {
  // Handle cases where locale might not be a string
  if (typeof locale !== 'string') {
    return typeof locale === 'number' || typeof locale === 'bigint' || typeof locale === 'boolean'
      ? String(locale)
      : 'Unknown Locale';
  }

  const parts = locale.split('-');
  const langCode = parts[0];
  const countryCode = parts[1];
  const scriptCode = parts[2];

  const langName = (LANGUAGES as Record<string, string>)[langCode] ?? langCode;
  const countryName = countryCode ? (COUNTRIES as Record<string, string>)[countryCode] : null;
  const scriptName = scriptCode ? (SCRIPTS as Record<string, string>)[scriptCode] : null;

  let result = langName;
  if (countryName) {
    result += ` (${countryName})`;
  }
  if (scriptName) {
    result += ` [${scriptName}]`;
  }

  return result;
};
