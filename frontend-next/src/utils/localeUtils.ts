 

// Utility functions for locale handling using backend API

interface LocaleRecord {
  id: string
  name: string
  native_name: string
  symbol: string
  direction: string
  standard: boolean
  models_codes: {
    deeplcode?: string | null
    google_translate_code?: string
    nllb_code?: string
  }
}

interface LocaleCache {
  idToCode: Map<string, string>
  idToName: Map<string, string>
  codeToName: Map<string, string>
  timestamp: number
}

// Cache for locale mappings
let localeCache: LocaleCache | null = null
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours

/**
 * Fetch locales from backend and build mapping cache
 */
async function fetchAndCacheLocales(): Promise<LocaleCache> {
  try {
    const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
    const response = await fetch(buildApiUrl(API_ENDPOINTS.LOCALES))
    
    if (!response.ok) {
      throw new Error(`Failed to fetch locales: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    const locales: LocaleRecord[] = data.locales || []

    // Build mapping caches
    const idToCode = new Map<string, string>()
    const idToName = new Map<string, string>()
    const codeToName = new Map<string, string>()

    locales.forEach(locale => {
      // Map locale ID to locale code (they're the same now)
      const localeCode = locale.id
      idToCode.set(locale.id, localeCode)
      
      // Map locale ID to display name
      idToName.set(locale.id, locale.name)
      
      // Map locale code to display name
      codeToName.set(localeCode, locale.name)
    })

    const cache: LocaleCache = {
      idToCode,
      idToName,
      codeToName,
      timestamp: Date.now()
    }

    localeCache = cache
    console.log(`Cached ${locales.length} locales from backend`)
    
    return cache

  } catch (error) {
    console.error('Failed to fetch locales from backend:', error)
    
    // Return empty cache on error to prevent crashes
    const emptyCache: LocaleCache = {
      idToCode: new Map(),
      idToName: new Map(),
      codeToName: new Map(),
      timestamp: Date.now()
    }
    
    localeCache = emptyCache
    return emptyCache
  }
}

/**
 * Ensure locale cache is available and fresh
 */
async function ensureLocaleCache(): Promise<LocaleCache> {
  const now = Date.now()
  
  // Return cached data if still valid
  if (localeCache && (now - localeCache.timestamp) < CACHE_DURATION) {
    return localeCache
  }

  // Fetch fresh data
  return await fetchAndCacheLocales()
}

/**
 * Initialize locale cache (call this early in app lifecycle)
 */
export async function initializeLocaleCache(): Promise<void> {
  try {
    await fetchAndCacheLocales()
  } catch (error) {
    console.error('Failed to initialize locale cache:', error)
  }
}

/**
 * Map Zendesk locale ID to locale code (async version)
 */
export async function mapLocaleIdToCode(localeId: string): Promise<string> {
  if (!localeId) return 'unknown'
  
  const cache = await ensureLocaleCache()
  return cache.idToCode.get(localeId) || localeId
}

/**
 * Map Zendesk locale ID to display name (async version)
 */
export async function mapLocaleIdToName(localeId: string): Promise<string> {
  if (!localeId) return 'Unknown'
  
  const cache = await ensureLocaleCache()
  return cache.idToName.get(localeId) || localeId
}

/**
 * Map locale code to display name (async version)
 */
export async function mapLocaleCodeToName(localeCode: string): Promise<string> {
  if (!localeCode) return 'Unknown'
  
  const cache = await ensureLocaleCache()
  return cache.codeToName.get(localeCode) || localeCode.toUpperCase()
}

/**
 * Synchronous version - returns cached value or fallback
 * Use this in React components that can't handle async operations
 */
export function mapLocaleIdToCodeSync(localeId: string): string {
  if (!localeId) return 'unknown'
  if (!localeCache) return localeId // Fallback if cache not initialized
  
  return localeCache.idToCode.get(localeId) || localeId
}

/**
 * Synchronous version - returns cached display name or fallback
 */
export function mapLocaleIdToNameSync(localeId: string): string {
  if (!localeId) return 'Unknown'
  if (!localeCache) return localeId // Fallback if cache not initialized
  
  return localeCache.idToName.get(localeId) || localeId
}

/**
 * Check if a string looks like a Zendesk locale ID (legacy function)
 * Note: We no longer use Zendesk IDs, but keeping this for backward compatibility
 */
export function isZendeskLocaleId(value: string): boolean {
  if (!value) return false
  // Zendesk IDs are typically 26-character alphanumeric strings
  // Now we use locale codes like "en-US", so this will return false for most cases
  return /^[A-Z0-9]{26}$/.test(value)
}

/**
 * Get all cached locale mappings (for debugging)
 */
export function getLocaleCacheInfo(): { 
  isInitialized: boolean
  totalLocales: number
  age: number
} {
  if (!localeCache) {
    return { isInitialized: false, totalLocales: 0, age: 0 }
  }
  
  return {
    isInitialized: true,
    totalLocales: localeCache.idToCode.size,
    age: Date.now() - localeCache.timestamp
  }
}

/**
 * Get a user-friendly display name for a locale
 */
export const getLocaleDisplayName = (localeCode: string): string => {
  const displayNames: Record<string, string> = {
    'en-us': 'English (US)',
    'en-gb': 'English (UK)',
    'en-ca': 'English (Canada)',
    'en-au': 'English (Australia)',
    'fr-fr': 'French (France)',
    'fr-ca': 'French (Canada)',
    'de-de': 'German',
    'es-es': 'Spanish (Spain)',
    'es-la': 'Spanish (Latin America)',
    'it-it': 'Italian',
    'pt-pt': 'Portuguese (Portugal)',
    'pt-br': 'Portuguese (Brazil)',
    'nl-nl': 'Dutch',
    'ru-ru': 'Russian',
    'uk-ua': 'Ukrainian',
    'pl-pl': 'Polish',
    'cs-cz': 'Czech',
    'sk-sk': 'Slovak',
    'zh-cn': 'Chinese (Simplified)',
    'zh-tw': 'Chinese (Traditional)',
    'ja-jp': 'Japanese',
    'ko-kr': 'Korean',
    'ar-ar': 'Arabic',
    'he-il': 'Hebrew',
    'th-th': 'Thai',
    'vi-vn': 'Vietnamese',
    'tr-tr': 'Turkish',
    'sv-se': 'Swedish',
    'no-no': 'Norwegian',
    'da-dk': 'Danish',
    'fi-fi': 'Finnish',
  }

  return displayNames[localeCode.toLowerCase()] || localeCode.toUpperCase()
}

/**
 * Locale cache initialization is now handled by AppDataContext to prevent duplicate API calls
 */

/**
 * Format locale label to include native name when available
 */
export function formatLocaleLabel(locale: { label: string; nativeName?: string; customFields?: any }): string {
  const englishName = locale.label
  const nativeName = locale.nativeName || locale.customFields?.native_name
  
  if (nativeName && nativeName !== englishName) {
    return `${englishName} (${nativeName})`
  }
  
  return englishName
}

/**
 * Get enhanced locale options with formatted labels
 */
export function getEnhancedLocaleOptions(locales: any[]): Array<{ value: string; label: string }> {
  return locales.map(locale => ({
    value: locale.value,
    label: formatLocaleLabel(locale)
  }))
} 
