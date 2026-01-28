import {
  IconAlertCircle,
  IconArchive,
  IconArrowDown,
  IconArrowUp,
  IconBolt,
  IconCircleCheck,
  IconCircleDashed,
  IconCircleSquare,
  IconCircleX,
  IconLoader2,
  IconMinus,
  IconPlayerPlay,
  IconSend,
  IconUsers,
} from '@tabler/icons-react';
import type { AppIcon } from '@/types/icons';

export interface StatusConfig {
  label: string;
  icon: AppIcon;
  iconName: string; // Name of the icon for canvas rendering
  color: string;
  bgColor: string;
  borderColor: string;
  faceColor: string; // Darkest color between font and background for symbols
  order?: number; // Display order for legend
}

export interface PriorityConfig {
  label: string;
  icon: AppIcon;
  color: string;
  bgColor: string;
  borderColor: string;
}

// Status configuration mapping - each status gets a unique color
export const STATUS_CONFIG: Record<string, StatusConfig> = {
  // DRAFT/DRAFTED status - gray
  DRAFT: {
    label: 'Draft',
    icon: IconCircleDashed,
    iconName: 'CircleDashed',
    color: 'var(--gray-9)',
    bgColor: 'var(--gray-3)', // Grayish background like in matrix
    borderColor: 'var(--gray-5)',
    faceColor: 'var(--gray-9)',
    order: 1,
  },

  DRAFTED: {
    label: 'Draft',
    icon: IconCircleDashed,
    iconName: 'CircleDashed',
    color: 'var(--gray-9)',
    bgColor: 'var(--gray-3)', // Grayish background like in matrix
    borderColor: 'var(--gray-5)',
    faceColor: 'var(--gray-9)',
    order: 1,
  },

  // NEW status - secondary light
  NEW: {
    label: 'New',
    icon: IconAlertCircle,
    iconName: 'AlertCircle',
    color: 'var(--gray-11)',
    bgColor: 'var(--gray-2)', // Secondary light
    borderColor: 'var(--gray-6)',
    faceColor: 'var(--gray-9)', // Swapped with ON HOLD
    order: 2,
  },

  // OPEN status - warning
  OPEN: {
    label: 'Open',
    icon: IconCircleDashed,
    iconName: 'CircleDashed',
    color: 'var(--orange-11)',
    bgColor: 'var(--orange-2)', // Warning light
    borderColor: 'var(--orange-6)',
    faceColor: 'var(--orange-11)', // Font color is darker
    order: 3,
  },

  // IN PROGRESS status - primary light (300)
  'IN PROGRESS': {
    label: 'In Progress',
    icon: IconPlayerPlay,
    iconName: 'Play',
    color: 'var(--accent-11)',
    bgColor: 'var(--accent-3)', // Primary light (300)
    borderColor: 'var(--accent-6)',
    faceColor: 'var(--accent-6)', // faceColor = borderColor
    order: 4,
  },

  // PENDING status - info light
  PENDING: {
    label: 'Pending',
    icon: IconLoader2,
    iconName: 'Loader2',
    color: 'var(--cyan-11)',
    bgColor: 'var(--cyan-2)', // Info light
    borderColor: 'var(--cyan-6)',
    faceColor: 'var(--cyan-8)', // Lighter cyan color
    order: 5,
  },

  // READY FOR REVIEW status
  'READY FOR REVIEW': {
    label: 'Ready for Review',
    icon: IconAlertCircle,
    iconName: 'AlertCircle',
    color: 'var(--plum-11)',
    bgColor: 'var(--plum-2)',
    borderColor: 'var(--plum-6)',
    faceColor: 'var(--plum-11)', // Font color is darker
    order: 6,
  },

  // SUBMITTED status - primary 800
  SUBMITTED: {
    label: 'Submitted',
    icon: IconSend,
    iconName: 'Send',
    color: 'var(--accent-1)', // Light text for dark background
    bgColor: 'var(--accent-8)', // Primary 800
    borderColor: 'var(--accent-9)', // Primary dark border
    faceColor: 'var(--accent-9)', // faceColor = borderColor (darker)
    order: 7,
  },

  // RECRUITING FREELANCER status
  'RECRUITING FREELANCER': {
    label: 'Recruiting Freelancer',
    icon: IconUsers,
    iconName: 'Users',
    color: 'var(--cyan-11)',
    bgColor: 'var(--cyan-2)',
    borderColor: 'var(--cyan-6)',
    faceColor: 'var(--cyan-11)', // Font color is darker
    order: 8,
  },

  // ON HOLD status - secondary dark
  'ON HOLD': {
    label: 'On-hold',
    icon: IconCircleSquare,
    iconName: 'CircleStop',
    color: 'var(--gray-1)', // Light text for dark background
    bgColor: 'var(--gray-9)', // Secondary dark
    borderColor: 'var(--gray-10)', // Gray dark border
    faceColor: 'var(--gray-11)', // Swapped with NEW
    order: 9,
  },

  // SOLVED status - success dark
  SOLVED: {
    label: 'Solved',
    icon: IconCircleCheck,
    iconName: 'CheckCircle',
    color: 'var(--green-1)', // Light text for dark background
    bgColor: 'var(--green-9)', // Success dark
    borderColor: 'var(--green-10)', // Success dark border
    faceColor: 'var(--green-9)', // Background color is darker
    order: 10,
  },

  // CLOSED status - secondary darkest background badge
  CLOSED: {
    label: 'Closed',
    icon: IconArchive,
    iconName: 'Archive',
    color: 'var(--gray-1)', // Light text for dark background
    bgColor: 'var(--gray-9)', // Secondary darkest background
    borderColor: 'var(--gray-10)', // Gray dark border
    faceColor: 'var(--gray-11)', // Darkest color
    order: 11,
  },

  // AWARDED status
  AWARDED: {
    label: 'Awarded',
    icon: IconCircleCheck,
    iconName: 'CheckCircle',
    color: 'var(--teal-11)',
    bgColor: 'var(--teal-2)',
    borderColor: 'var(--teal-6)',
    faceColor: 'var(--teal-11)', // Font color is darker
    order: 12,
  },

  // CANCELLED status
  CANCELLED: {
    label: 'Cancelled',
    icon: IconCircleX,
    iconName: 'CircleX',
    color: 'var(--red-11)',
    bgColor: 'var(--red-2)',
    borderColor: 'var(--red-6)',
    faceColor: 'var(--red-11)', // Font color is darker
    order: 13,
  },
};

// Fallback configuration for unknown statuses
export const DEFAULT_STATUS_CONFIG: StatusConfig = {
  label: 'Unknown',
  icon: IconAlertCircle,
  iconName: 'AlertCircle',
  color: 'var(--gray-11)',
  bgColor: 'var(--gray-2)',
  borderColor: 'var(--gray-6)',
  faceColor: 'var(--gray-11)', // Font color is darker
};

// Color palette for custom statuses (using Radix colors)
const CUSTOM_STATUS_COLORS = [
  {
    color: 'var(--accent-11)',
    bgColor: 'var(--accent-2)',
    borderColor: 'var(--accent-6)',
    faceColor: 'var(--accent-11)',
  },
  {
    color: 'var(--cyan-11)',
    bgColor: 'var(--cyan-2)',
    borderColor: 'var(--cyan-6)',
    faceColor: 'var(--cyan-11)',
  },
  {
    color: 'var(--teal-11)',
    bgColor: 'var(--teal-2)',
    borderColor: 'var(--teal-6)',
    faceColor: 'var(--teal-11)',
  },
  {
    color: 'var(--mint-11)',
    bgColor: 'var(--mint-2)',
    borderColor: 'var(--mint-6)',
    faceColor: 'var(--mint-11)',
  },
  {
    color: 'var(--lime-11)',
    bgColor: 'var(--lime-2)',
    borderColor: 'var(--lime-6)',
    faceColor: 'var(--lime-11)',
  },
  {
    color: 'var(--amber-11)',
    bgColor: 'var(--amber-2)',
    borderColor: 'var(--amber-6)',
    faceColor: 'var(--amber-11)',
  },
  {
    color: 'var(--orange-11)',
    bgColor: 'var(--orange-2)',
    borderColor: 'var(--orange-6)',
    faceColor: 'var(--orange-11)',
  },
  {
    color: 'var(--tomato-11)',
    bgColor: 'var(--tomato-2)',
    borderColor: 'var(--tomato-6)',
    faceColor: 'var(--tomato-11)',
  },
  {
    color: 'var(--pink-11)',
    bgColor: 'var(--pink-2)',
    borderColor: 'var(--pink-6)',
    faceColor: 'var(--pink-11)',
  },
  {
    color: 'var(--plum-11)',
    bgColor: 'var(--plum-2)',
    borderColor: 'var(--plum-6)',
    faceColor: 'var(--plum-11)',
  },
  {
    color: 'var(--violet-11)',
    bgColor: 'var(--violet-2)',
    borderColor: 'var(--violet-6)',
    faceColor: 'var(--violet-11)',
  },
  {
    color: 'var(--iris-11)',
    bgColor: 'var(--iris-2)',
    borderColor: 'var(--iris-6)',
    faceColor: 'var(--iris-11)',
  },
];

/**
 * Simple hash function to generate consistent index from string
 */
const hashString = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

/**
 * Get status configuration for a given status label
 */
export const getStatusConfig = (statusLabel?: string): StatusConfig => {
  if (!statusLabel) return DEFAULT_STATUS_CONFIG;
  const upperLabel = statusLabel.toUpperCase();

  // Check if it's a predefined status
  if (STATUS_CONFIG[upperLabel]) {
    return STATUS_CONFIG[upperLabel];
  }

  // For custom statuses, assign a unique color from the palette
  const colorIndex = hashString(statusLabel) % CUSTOM_STATUS_COLORS.length;
  const colors = CUSTOM_STATUS_COLORS[colorIndex];

  return {
    label: statusLabel,
    icon: IconAlertCircle,
    iconName: 'AlertCircle',
    ...colors,
    order: 999, // Custom statuses appear last
  };
};

/**
 * Get all available status configurations
 */
export const getAllStatusConfigs = (): StatusConfig[] => {
  return Object.values(STATUS_CONFIG);
};

/**
 * Get the display order for a status (based on STATUS_CONFIG order)
 * Returns a number for sorting - lower numbers come first
 */
export const getStatusOrder = (statusLabel?: string): number => {
  if (!statusLabel) return 999;
  const upperLabel = statusLabel.toUpperCase();
  const statusKeys = Object.keys(STATUS_CONFIG);
  const index = statusKeys.indexOf(upperLabel);
  return index >= 0 ? index : 999; // Unknown statuses go to the end
};

// Priority configuration mapping
export const PRIORITY_CONFIG: Record<string, PriorityConfig> = {
  // LOW priority
  low: {
    label: 'Low',
    icon: IconArrowDown,
    color: 'var(--gray-11)',
    bgColor: 'var(--gray-2)',
    borderColor: 'var(--gray-6)',
  },

  // NORMAL priority (default)
  normal: {
    label: 'Normal',
    icon: IconMinus,
    color: 'var(--accent-11)',
    bgColor: 'var(--accent-2)',
    borderColor: 'var(--accent-6)',
  },

  // HIGH priority
  high: {
    label: 'High',
    icon: IconArrowUp,
    color: 'var(--orange-11)',
    bgColor: 'var(--orange-2)',
    borderColor: 'var(--orange-6)',
  },

  // URGENT priority
  urgent: {
    label: 'Urgent',
    icon: IconBolt,
    color: 'var(--red-11)',
    bgColor: 'var(--red-2)',
    borderColor: 'var(--red-6)',
  },
};

// Fallback configuration for unknown priorities
export const DEFAULT_PRIORITY_CONFIG: PriorityConfig = {
  label: 'Normal',
  icon: IconMinus,
  color: 'var(--accent-11)',
  bgColor: 'var(--accent-2)',
  borderColor: 'var(--accent-6)',
};

/**
 * Get priority configuration for a given priority value
 */
export const getPriorityConfig = (priority?: string): PriorityConfig => {
  if (!priority) return DEFAULT_PRIORITY_CONFIG;

  const lowerPriority = priority.toLowerCase();
  return PRIORITY_CONFIG[lowerPriority] || DEFAULT_PRIORITY_CONFIG;
};

/**
 * Get all available priority configurations
 */
export const getAllPriorityConfigs = (): PriorityConfig[] => {
  return Object.values(PRIORITY_CONFIG);
};
