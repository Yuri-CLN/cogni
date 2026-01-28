/**
 * Centralized color utilities for design system components
 */

// Primary color fallback - primary is always an alias for accentColor from Radix UI
// Default accent color is 'blue' as set in RadixTheme
export const PRIMARY_COLOR_FALLBACK = 'blue';

/**
 * Allowed Radix UI theme colors
 * Includes all colors available in Radix UI ThemePanel
 */
export const ALLOWED_COLORS = [
  'gray',
  'mauve',
  'slate',
  'sage',
  'olive',
  'sand',
  'blue',
  'red',
  'green',
  'teal',
  'ruby',
  'amber',
  'orange',
  'crimson',
  'jade',
  'pink',
  'plum',
  'purple',
  'violet',
  'iris',
  'indigo',
  'yellow',
  'gold',
  'cyan',
  'lime',
  'mint',
  'bronze',
  'tomato',
  'grass',
  'brown',
  'sky',
] as const;

export type AllowedColor = typeof ALLOWED_COLORS[number];

/**
 * Color mapping for design system colors to Radix UI colors
 */
export type ColorMapping = {
  primary: AllowedColor;
  secondary: AllowedColor;
  default: AllowedColor;
  success: AllowedColor;
  warning: AllowedColor;
  info: AllowedColor;
  error: AllowedColor;
  destructive: AllowedColor;
  feature: AllowedColor;
  orange: AllowedColor;
  blue: AllowedColor;
  red: AllowedColor;
  green: AllowedColor;
  gray: AllowedColor;
  teal: AllowedColor;
};

/**
 * Default color mappings for design system
 * Note: primary is always an alias for accentColor from Radix UI (default: 'blue')
 */
export const DEFAULT_COLOR_MAPPINGS: ColorMapping = {
  primary: 'blue',
  secondary: 'gray',
  default: 'gray',
  success: 'jade',
  warning: 'amber',
  info: 'blue',
  error: 'crimson',
  destructive: 'ruby',
  feature: 'pink',
  orange: 'orange',
  blue: 'blue',
  red: 'red',
  green: 'green',
  gray: 'gray',
  teal: 'teal',
};

/**
 * Resolve design system color to Radix UI color
 *
 * @param color - Design system color name
 * @param accentColor - Current theme accent color (optional)
 * @param colorMappings - Custom color mappings (optional)
 * @returns Radix UI color name or undefined for special cases
 */
export function resolveColor<T extends string | undefined = string>(
  color: keyof ColorMapping | string,
  accentColor?: string,
  colorMappings: Partial<ColorMapping> = {}
): T {
  // Check if color is a direct Radix UI color - pass it through
  if (isAllowedColor(color)) {
    return color as T;
  }

  const mappings = { ...DEFAULT_COLOR_MAPPINGS, ...colorMappings };

  // Handle semantic design system colors
  switch (color) {
    case 'primary':
      // Primary is always an alias for accentColor from Radix UI
      // Use accentColor if it's allowed, otherwise fallback to blue
      return (
        ALLOWED_COLORS.includes(accentColor as AllowedColor) ? accentColor : PRIMARY_COLOR_FALLBACK
      ) as T;

    case 'secondary':
    case 'default':
    case 'success':
    case 'warning':
    case 'info':
    case 'error':
    case 'destructive':
    case 'feature':
    case 'orange':
    case 'blue':
    case 'red':
    case 'green':
    case 'gray':
    case 'teal':
      return mappings[color as keyof ColorMapping] as T;

    default:
      return mappings.default as T;
  }
}

/**
 * Check if color is allowed in Radix UI theme
 */
export function isAllowedColor(color: string): color is AllowedColor {
  return ALLOWED_COLORS.includes(color as AllowedColor);
}

/**
 * Get primary color with fallback
 */
export function getPrimaryColor(accentColor?: string): AllowedColor {
  return isAllowedColor(accentColor || '')
    ? (accentColor as AllowedColor)
    : PRIMARY_COLOR_FALLBACK;
}


