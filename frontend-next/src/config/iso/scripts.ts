/**
 * ISO 15924 Script Codes
 * Based on official ISO 15924 standard
 */
export const ISO_15924_SCRIPTS = {
  'Latn': 'Latin',
  'Hans': 'Han (Simplified)',
  'Hant': 'Han (Traditional)',
  'Cyrl': 'Cyrillic',
  'Deva': 'Devanagari',
  'Arab': 'Arabic',
  'Beng': 'Bengali',
  'Taml': 'Tamil',
  'Telu': 'Telugu',
  'Mlym': 'Malayalam',
  'Guru': 'Gurmukhi',
  'Knda': 'Kannada',
  'Thai': 'Thai',
  'Kore': 'Hangul (Korean)',
  'Jpan': 'Japanese (mixed Han+Kana)',
  'Grek': 'Greek',
  'Ethi': "Ethiopic (Ge'ez)",
  'Hebr': 'Hebrew',
  'Sinh': 'Sinhala',
  'Mymr': 'Myanmar (Burmese)',
  'Laoo': 'Lao',
  'Geor': 'Georgian',
  'Armn': 'Armenian',
  'Cher': 'Cherokee',
  'Tfng': 'Tifinagh'
} as const;

// Backwards compatibility export
export const SCRIPTS = ISO_15924_SCRIPTS;
