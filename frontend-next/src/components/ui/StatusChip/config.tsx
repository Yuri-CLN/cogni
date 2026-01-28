import {
  IconAlertTriangle,
  IconArchive,
  IconArrowBack,
  IconArrowBackUpDouble,
  IconArrowLeftRight,
  IconArrowsJoin2,
  IconBan,
  IconBasketStar,
  IconCheck,
  IconCircleCheck,
  IconCircleCheckFilled,
  IconCircleDashed,
  IconCircleX,
  IconClipboard,
  IconClipboardList,
  IconClock,
  IconDatabase,
  IconEyeCheck,
  IconFile,
  IconFileText,
  IconHelpCircle,
  IconInfoCircle,
  IconKey,
  IconKeyOff,
  IconLanguage,
  IconLanguageKatakana,
  IconLoader,
  IconLoader2,
  IconMessage,
  IconPlayerPlay,
  IconPlayerPlayFilled,
  IconPlayerStopFilled,
  IconQuestionMark,
  IconSend,
  IconSettings,
  IconShield,
  IconSquareRoundedNumber1Filled as Tier1,
  IconSquareRoundedNumber2Filled as Tier2,
  IconSquareRoundedNumber3Filled as Tier3,
  IconSquareRoundedNumber4Filled as Tier4,
  IconSquareRoundedNumber5Filled as Tier5,
  IconStar,
  IconTextScan2,
  IconTransfer,
  IconUpload,
  IconUser,
  IconUserCircle,
  IconUsers,
  IconX,
} from '@tabler/icons-react';
import type { ReactNode } from 'react';
import type { BadgeColor, BadgeVariant } from '@/components/ui';
import { resolveColor } from '@/utils/colorUtils';

export type EntityType =
  | 'import_mapping'
  | 'file'
  | 'upload'
  | 'wizard_step'
  | 'file_mapping'
  | 'import'
  | 'csv_file'
  | 'bid'
  | 'project'
  | 'client-project'
  | 'user'
  | 'content_type'
  | 'assignment'
  | 'methodology'
  | 'issue'
  | 'milestone'
  | 'participant';

export type StatusConfig = {
  color?: BadgeColor;
  variant?: BadgeVariant;
  icon?: () => ReactNode;
  /**
   * Optional filled icon version. Used for icon-only rendering when the badge has a filled
   * background (e.g., contained/solid/soft/surface/ghost).
   *
   * If not provided, the outline icon will be used as a fallback.
   */
  iconFilled?: () => ReactNode;
  label?: string;
};

/**
 * Chart styles for pie charts that match Badge styling
 * All colors use Radix UI color palette format: var(--{color}-{shade})
 */
export interface ChartStyles {
  fill: string; // Fill color (CSS variable from Radix palette)
  stroke?: string; // Stroke color (CSS variable from Radix palette, optional)
  strokeWidth?: number; // Stroke width (optional)
  strokeDasharray?: string; // Dashed stroke for dashed variant
}

// Default status mapping - applies to all entity types unless overridden
export const defaultStatusMapping: Record<string, StatusConfig> = {
  // Common statuses
  pending: {
    color: 'default',
    variant: 'dashed',
    icon: () => <IconClock />,
    label: 'Pending',
  },
  processing: {
    color: 'info',
    variant: 'soft',
    icon: () => <IconLoader />,
    label: 'Processing',
  },
  completed: {
    color: 'success',
    variant: 'surface',
    icon: () => <IconCircleCheck />,
    iconFilled: () => <IconCircleCheckFilled />,
    label: 'Completed',
  },
  failed: {
    color: 'error',
    variant: 'surface',
    icon: () => <IconCircleX />,
    label: 'Failed',
  },
  error: {
    color: 'error',
    variant: 'surface',
    icon: () => <IconAlertTriangle />,
    label: 'Error',
  },
  cancelled: {
    color: 'error',
    variant: 'surface',
    icon: () => <IconBan />,
    label: 'Cancelled',
  },
  active: {
    color: 'success',
    variant: 'surface',
    icon: () => <IconCheck />,
    label: 'Active',
  },
  inactive: {
    color: 'default',
    variant: 'surface',
    icon: () => <IconX />,
    label: 'Inactive',
  },
  success: {
    color: 'success',
    variant: 'surface',
    icon: () => <IconCircleCheck />,
    iconFilled: () => <IconCircleCheckFilled />,
    label: 'Success',
  },
  warning: {
    color: 'warning',
    variant: 'soft',
    icon: () => <IconAlertTriangle />,
    label: 'Warning',
  },
  info: {
    color: 'info',
    variant: 'soft',
    icon: () => <IconInfoCircle />,
    label: 'Info',
  },
  draft: {
    color: 'gray',
    variant: 'dashed',
    icon: () => <IconFile />,
    label: 'Draft',
  },
  published: {
    color: 'success',
    variant: 'surface',
    icon: () => <IconCircleCheck />,
    iconFilled: () => <IconCircleCheckFilled />,
    label: 'Published',
  },
  archived: {
    color: 'default',
    variant: 'surface',
    icon: () => <IconArchive />,
    label: 'Archived',
  },
  approved: {
    color: 'success',
    variant: 'solid',
    icon: () => <IconCheck />,
    label: 'Approved',
  },
  rejected: {
    color: 'error',
    variant: 'surface',
    icon: () => <IconX />,
    label: 'Rejected',
  },
  pending_review: {
    color: 'info',
    variant: 'dashed',
    icon: () => <IconClock />,
    label: 'Pending Review',
  },
};

// Entity type specific overrides
// NOTE: For CogDebrief we intentionally keep only the default mapping.
// New project-specific status collections can be added later when needed.
export const entityTypeOverrides: Partial<
  Record<EntityType, Record<string, Partial<StatusConfig>>>
> = {
  project: {
    draft: {
      color: 'gray',
      variant: 'dashed',
      icon: () => <IconFile />,
      label: 'Draft',
    },
    active: {
      color: 'success',
      variant: 'soft',
      icon: () => <IconPlayerPlay />,
      iconFilled: () => <IconPlayerPlayFilled />,
      label: 'Active',
    },
    completed: {
      color: 'success',
      variant: 'surface',
      icon: () => <IconCircleCheck />,
      iconFilled: () => <IconCircleCheckFilled />,
      label: 'Completed',
    },
    archived: {
      color: 'default',
      variant: 'surface',
      icon: () => <IconArchive />,
      label: 'Archived',
    },
  },
  participant: {
    draft: {
      color: 'gray',
      variant: 'dashed',
      icon: () => <IconFile />,
      label: 'Draft',
    },
    approved: {
      color: 'success',
      variant: 'soft',
      icon: () => <IconCheck />,
      label: 'Approved',
    },
    archived: {
      color: 'default',
      variant: 'surface',
      icon: () => <IconArchive />,
      label: 'Archived',
    },
    enrolled: {
      color: 'info',
      variant: 'soft',
      icon: () => <IconUserCircle />,
      label: 'Enrolled',
    },
    interviewed: {
      color: 'primary',
      variant: 'soft',
      icon: () => <IconMessage />,
      label: 'Interviewed',
    },
    study_completed: {
      color: 'success',
      variant: 'surface',
      icon: () => <IconCircleCheckFilled />,
      label: 'Study Completed',
    },
  },
};

/**
 * Normalize status string for consistent matching
 *
 * Converts status to lowercase and replaces spaces/dashes with underscores.
 * This allows matching statuses regardless of case or separator characters.
 * Uses snake_case format which is standard for object keys in JS/TS.
 *
 * @example
 * normalizeStatus('Draft') // 'draft'
 * normalizeStatus('In Progress') // 'in_progress'
 * normalizeStatus('ready-for-review') // 'ready_for_review'
 * normalizeStatus('READY_FOR_REVIEW') // 'ready_for_review'
 * normalizeStatus('  In  Progress  ') // 'in_progress' (trims whitespace)
 *
 * @param status - Status string to normalize
 * @returns Normalized status string in lowercase with underscores (snake_case)
 */
export function normalizeStatus(status: string): string {
  if (!status || typeof status !== 'string') {
    return '';
  }
  // Trim whitespace, convert to lowercase, replace spaces/dashes with underscores
  // Then replace multiple underscores with single underscore
  return status
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, ''); // Remove leading/trailing underscores
}

/**
 * Get status configuration with priority:
 * 1. Entity type override (if exists)
 * 2. Default status mapping
 * 3. Fallback for unknown statuses (bright pink, dashed, question mark icon)
 */
export function getStatusConfig(status: string, entityType?: EntityType): StatusConfig {
  if (!status) {
    return {
      color: 'default',
      variant: 'dashed',
      icon: () => <IconQuestionMark />,
      label: 'Unknown',
    };
  }

  // Normalize status: lowercase and replace spaces/dashes with underscores (snake_case)
  // This allows matching statuses regardless of case or separator characters
  const normalizedStatus = normalizeStatus(status);

  // Check entity type override first (using normalized status)
  // If override exists, use it directly without merging with defaultConfig
  // This allows full control over entity-specific status mappings
  if (entityType && entityTypeOverrides[entityType]?.[normalizedStatus]) {
    const override = entityTypeOverrides[entityType][normalizedStatus];
    // Use override directly, but ensure required fields have defaults
    return {
      color: override.color ?? 'default',
      variant: override.variant ?? 'surface',
      icon: override.icon,
      iconFilled: override.iconFilled,
      label: override.label ?? status,
    };
  }

  // Fall back to default mapping (try both original and normalized)
  const defaultConfig = defaultStatusMapping[status] || defaultStatusMapping[normalizedStatus];
  if (defaultConfig) {
    return defaultConfig;
  }

  // Fallback for unknown statuses - bright pink, dashed variant, question mark icon
  // This makes it clear that the status needs to be configured
  return {
    color: 'feature',
    variant: 'dashed',
    icon: () => <IconQuestionMark />,
    label: `${status} (needs mapping)`,
  };
}

function isFilledVariant(variant: BadgeVariant): boolean {
  /**
   * Icon-only heuristic:
   * - `contained/solid`: should strongly read as "filled" → prefer filled icons.
   * - `surface`: visually closer to an outlined icon (light fill + border) → prefer outline.
   * - `soft`: still reads as a filled badge, so filled icons are typically more consistent.
   * - Others (`ghost/...`): keep conservative default (outline) to avoid overly heavy icons.
   */
  return variant === 'contained' || variant === 'solid' || variant === 'soft';
}

/**
 * Returns a ready-to-render icon ReactNode for a given status, selecting filled vs outline
 * based on the status variant.
 */
export function getStatusIconNode(
  status: string,
  entityType?: EntityType,
  options?: {
    /**
     * Force filled or outline behavior.
     * If omitted, derives it from the status variant.
     */
    preferFilled?: boolean;
  },
): ReactNode | undefined {
  const statusConfig = getStatusConfig(status, entityType);
  const variant = statusConfig.variant || 'surface';
  const preferFilled = options?.preferFilled ?? isFilledVariant(variant);

  const iconFn = preferFilled
    ? (statusConfig.iconFilled ?? statusConfig.icon)
    : (statusConfig.icon ?? statusConfig.iconFilled);

  return iconFn ? iconFn() : undefined;
}

/**
 * Returns the Radix CSS variable for the status icon color (e.g. var(--accent-11)).
 * This is used for icon-only UIs (dropdowns/list items) where backgrounds cannot be colored.
 */
export function getStatusIconColorVar(
  status: string,
  entityType?: EntityType,
  accentColor: string = 'blue',
  shade: number = 11,
): string {
  const statusConfig = getStatusConfig(status, entityType);
  const badgeColor = statusConfig.color || 'default';

  // Resolve semantic color to Radix palette name (e.g. 'primary' -> accent, 'info' -> cyan)
  const radixColor = resolveColor(badgeColor, accentColor);

  // For primary color, use --accent-* instead of the resolved concrete palette name.
  const isPrimary = badgeColor === 'primary';
  const colorPrefix = isPrimary ? 'accent' : radixColor;

  return `var(--${colorPrefix}-${shade})`;
}

/**
 * Mapping of Badge variants to Radix UI color shades (1-12)
 * Used to generate chart styles that match Badge appearance
 */
const variantShadeMapping: Record<
  BadgeVariant,
  {
    fill: number; // Shade for fill (1-12)
    stroke?: number; // Shade for stroke (1-12, optional)
    strokeWidth?: number; // Stroke width
    strokeDasharray?: string; // Dashed stroke for dashed variant
  }
> = {
  contained: { fill: 9, stroke: 9, strokeWidth: 0 }, // Dark fill
  solid: { fill: 9, stroke: 9, strokeWidth: 0 }, // Alias of contained
  // Charts/progress bars need slightly stronger contrast than chips to avoid looking "washed out"
  // on thin segments. Keep relationships (soft < surface < contained), but bump fills by ~1 shade.
  soft: { fill: 4, stroke: undefined, strokeWidth: 0 },
  surface: { fill: 6, stroke: 7, strokeWidth: 1 },
  outlined: { fill: 3, stroke: 9, strokeWidth: 2 },
  dashed: { fill: 4, stroke: 7, strokeWidth: 1, strokeDasharray: '4 2' },
  ghost: { fill: 3, stroke: undefined, strokeWidth: 0 },
};

/**
 * Get chart styles (CSS variables) for a status that match Badge styling
 * Uses Radix UI color palette and variant mapping to generate styles
 *
 * @param status - Status string
 * @param entityType - Optional entity type for entity-specific overrides
 * @param accentColor - Optional accent color from theme (defaults to 'blue')
 * @returns ChartStyles object with fill, stroke, strokeWidth, and strokeDasharray
 */
export function getStatusChartStyles(
  status: string,
  entityType?: EntityType,
  accentColor: string = 'blue',
): ChartStyles {
  const statusConfig = getStatusConfig(status, entityType);
  const badgeColor = statusConfig.color || 'default';
  const variant = statusConfig.variant || 'surface';

  // Resolve semantic color to Radix UI color name using colorUtils
  const radixColor = resolveColor(badgeColor, accentColor);

  // Get shade mapping for variant (fallback to surface if not found)
  const shadeMapping = variantShadeMapping[variant] || variantShadeMapping.surface;

  // Generate CSS variables in Radix UI format
  // For primary color, use --accent-* instead of --blue-*
  const isPrimary = badgeColor === 'primary';
  const colorPrefix = isPrimary ? 'accent' : radixColor;

  const fill = `var(--${colorPrefix}-${shadeMapping.fill})`;

  const styles: ChartStyles = {
    fill,
  };

  // Add stroke if defined in mapping
  if (shadeMapping.stroke !== undefined) {
    styles.stroke = `var(--${colorPrefix}-${shadeMapping.stroke})`;
  }

  // Add strokeWidth if defined
  if (shadeMapping.strokeWidth !== undefined && shadeMapping.strokeWidth > 0) {
    styles.strokeWidth = shadeMapping.strokeWidth;
  }

  // Add strokeDasharray for dashed variant
  if (shadeMapping.strokeDasharray) {
    styles.strokeDasharray = shadeMapping.strokeDasharray;
  }

  return styles;
}

/**
 * Get chart color (CSS variable) for a status
 * Converts BadgeColor from StatusConfig to CSS variable suitable for charts
 * Uses -9 shade for solid chart colors
 *
 * @deprecated Use getStatusChartStyles instead for full styling support
 *
 * @param status - Status string
 * @param entityType - Optional entity type for entity-specific overrides
 * @param accentColor - Optional accent color from theme (defaults to 'blue')
 * @returns CSS variable string (e.g., 'var(--jade-9)', 'var(--blue-9)')
 */
export function getStatusChartColor(
  status: string,
  entityType?: EntityType,
  accentColor: string = 'blue',
): string {
  // Use getStatusChartStyles and return only fill for backward compatibility
  const styles = getStatusChartStyles(status, entityType, accentColor);
  return styles.fill;
}

/**
 * Status ordering for charts/legends.
 * Only defined for entities that currently render status-based charts.
 */
const statusOrderByEntityType: Partial<Record<EntityType, string[]>> = {
  bid: [
    'draft',
    'new',
    'open',
    'in_progress',
    'pending',
    'ready_for_review',
    'submitted',
    'recruiting_freelancer',
    'on_hold',
    'awarded',
    'solved',
    'closed',
    'cancelled',
  ],
  project: [
    'draft',
    'to_do',
    'new',
    'open',
    'in_progress',
    'pending',
    'ready_for_review',
    'submitted',
    'on_hold',
    'awarded',
    'completed',
    'solved',
    'closed',
    'archived',
    'cancelled',
  ],
  assignment: [
    'draft',
    'new',
    'open',
    'in_progress',
    'pending',
    'ready_for_review',
    'submitted',
    'recruiting_freelancer',
    'on_hold',
    'awarded',
    'solved',
    'closed',
    'cancelled',
  ],
  participant: [
    'draft',
    'approved',
    'enrolled',
    'interviewed',
    'study_completed',
    'archived',
  ],
};

/**
 * Returns a numeric ordering for a status within an entity type.
 * Unknown statuses sort last.
 */
export function getStatusOrder(status: string, entityType?: EntityType): number {
  if (!entityType) return 999;
  const order = statusOrderByEntityType[entityType];
  if (!order) return 999;

  const normalizedStatus = normalizeStatus(status);
  const idx = order.indexOf(normalizedStatus);
  return idx >= 0 ? idx : 999;
}
