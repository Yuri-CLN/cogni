'use client';

import { IconCheck, IconClock, IconExternalLink, IconSearch, IconX } from '@tabler/icons-react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  Flex,
  Heading,
  Section,
  SegmentedControl,
  Table,
  Text,
  TextField,
} from '@/components/ui';

// Design system pages that exist
const DESIGN_SYSTEM_PAGES = [
  'alert',
  'alert-dialog',
  'avatar',
  'badge',
  'button',
  'button-group',
  'card',
  'checkbox-cards',
  'checkbox-group',
  'context-menu',
  'copy-to-clipboard',
  'counting-number',
  'date-picker',
  'datalist',
  'decorative-box',
  'dialog',
  'empty-content',
  'form-components',
  'file-format-icon',
  'file-icon',
  'dropdown-menu',
  'heading',
  'hint',
  'icon-button',
  'language-chip',
  'languages',
  'methodology-badge',
  'radio-cards',
  'select',
  'segmented-control',
  'status-chip',
  'tab-nav',
  'tabs',
  'table',
  'text',
  'toaster',
  'typography',
];

// Complete list of Radix UI components from @radix-ui/themes
const RADIX_UI_COMPONENTS = [
  // Layout
  'Box',
  'Flex',
  'Grid',
  'Container',
  'Section',
  'Inset',
  'Row',
  // Typography
  'Text',
  'Heading',
  'Code',
  'Blockquote',
  'Quote',
  'Em',
  'Strong',
  'Kbd',
  // Buttons
  'Button',
  'IconButton',
  // Cards
  'Card',
  'CardHeader',
  'CardTitle',
  'CardDescription',
  'CardContent',
  'CardFooter',
  // Badges
  'Badge',
  // Forms
  'TextField',
  'TextArea',
  'Select',
  'Checkbox',
  'Radio',
  'RadioGroup',
  'Switch',
  'Slider',
  'Label',
  // Navigation
  'Tabs',
  'TabNav',
  'Link',
  'Breadcrumb',
  // Overlays
  'Dialog',
  'AlertDialog',
  'Popover',
  'HoverCard',
  'Tooltip',
  'DropdownMenu',
  'ContextMenu',
  // Data Display
  'Table',
  'Avatar',
  'Progress',
  'ProgressCircle',
  'Skeleton',
  'Spinner',
  // Other
  'Separator',
  'Divider',
  'VisuallyHidden',
  'Portal',
  'AccessibleIcon',
  'Reset',
  'Slot',
  'AspectRatio',
  'List',
  'ListItem',
  'Callout',
  'DataList',
  'CheckboxCards',
  'CheckboxGroup',
  'RadioCards',
  'SegmentedControl',
];

// Component status data
interface ComponentStatus {
  name: string;
  status: 'updated' | 'pending' | 'not-started';
  category: string;
  notes?: string;
  lastUpdated?: string;
  hasDesignSystemPage?: boolean;
  group: 'radix-ui' | 'ui' | 'smart';
  isWrapper?: boolean;
  radixComponent?: string;
  hasScssFile?: boolean;
  bemRefactored?: boolean; // BEM naming refactoring status
}

// Function to convert component name to SCSS filename
function getScssFileName(componentName: string): string {
  // Handle special cases
  const specialCases: Record<string, string> = {
    FileFormatIcon: 'FileFormatIcon',
  };

  if (specialCases[componentName]) {
    return specialCases[componentName];
  }

  // Convert PascalCase to kebab-case and add underscore prefix
  // e.g., "Button" -> "_button", "CheckboxCards" -> "_checkbox-cards"
  const kebabCase = componentName.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();

  return `_${kebabCase}`;
}

// Function to check if SCSS file exists (we'll check against known files)
function hasScssFile(componentName: string): boolean {
  const scssFileName = getScssFileName(componentName);
  const knownScssFiles = [
    '_alert',
    '_alert-dialog',
    '_accessible-icon',
    '_aspect-ratio',
    '_assignment-type-badge',
    '_avatar',
    '_badge',
    '_blockquote',
    '_breadcrumb',
    '_button',
    '_callout',
    '_card',
    '_checkbox-cards',
    '_checkbox-group',
    '_checkbox',
    '_code',
    '_container',
    '_context-menu',
    '_copy-to-clipboard',
    '_data-list',
    '_decorative-box',
    '_dialog',
    '_divider',
    '_dropdown-menu',
    '_empty-content',
    '_em',
    '_file-icon',
    'FileFormatIcon',
    '_flex',
    '_grid',
    '_heading',
    '_help-text',
    '_hint',
    '_hover-card',
    '_icon-box',
    '_icon-button',
    '_inset',
    '_kbd',
    '_label',
    '_link',
    '_list',
    '_list-item',
    '_methodology-badge',
    '_new-data-grid',
    '_popover',
    '_portal',
    '_progress-circle',
    '_progress',
    '_project-priority-badge',
    '_radio',
    '_radio-group',
    '_radio-cards',
    '_reset',
    '_row',
    '_scroll-area',
    '_section',
    '_segmented-control',
    '_select',
    '_separator',
    '_skeleton',
    '_slider',
    '_slot',
    '_spinner',
    '_status-chip',
    '_strong',
    '_switch',
    '_tab-nav',
    '_table',
    '_tabs',
    '_text',
    '_text-area',
    '_text-field',
    '_tooltip',
    '_typography',
    '_visually-hidden',
  ];

  return knownScssFiles.includes(scssFileName);
}

const COMPONENTS_DATA: ComponentStatus[] = [
  // Radix UI Wrappers
  {
    name: 'Box',
    status: 'updated',
    category: 'Layout',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Box',
    lastUpdated: '2025-01-27',
    notes: 'Updated to match example-app version, using ComponentPropsWithoutRef',
    hasScssFile: true,
  },
  {
    name: 'Flex',
    status: 'updated',
    category: 'Layout',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Flex',
    lastUpdated: '2025-01-27',
    notes: 'Updated to match example-app version, using ComponentPropsWithoutRef',
    hasScssFile: true,
  },
  {
    name: 'Grid',
    status: 'updated',
    category: 'Layout',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Grid',
    lastUpdated: '2025-01-27',
    notes: 'Updated to match example-app version, wrapper component',
    hasScssFile: true,
  },
  {
    name: 'Container',
    status: 'updated',
    category: 'Layout',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Container',
    lastUpdated: '2025-01-27',
    notes: 'Updated to match example-app version',
    hasScssFile: true,
  },
  {
    name: 'Section',
    status: 'updated',
    category: 'Layout',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Section',
    lastUpdated: '2025-01-27',
    notes: 'Updated to use Box, Flex, Grid from design system instead of @radix-ui/themes',
    hasScssFile: true,
  },
  {
    name: 'Row',
    status: 'updated',
    category: 'Layout',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Row',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to use Box, Flex, Grid from design system instead of @radix-ui/themes, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'Inset',
    status: 'updated',
    category: 'Layout',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Inset',
    lastUpdated: '2025-01-27',
    notes: 'Updated to match example-app version, wrapper component',
    hasScssFile: true,
  },

  {
    name: 'Text',
    status: 'updated',
    category: 'Typography',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Text',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using useThemeContext and resolveColorUtil from colorUtils, BEM refactoring completed',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'Heading',
    status: 'updated',
    category: 'Typography',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Heading',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using useThemeContext and resolveColorUtil from colorUtils, BEM refactoring completed',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'Code',
    status: 'updated',
    category: 'Typography',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Code',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component',
    hasScssFile: true,
  },
  {
    name: 'Blockquote',
    status: 'updated',
    category: 'Typography',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Blockquote',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component',
    hasScssFile: true,
  },
  {
    name: 'Quote',
    status: 'updated',
    category: 'Typography',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Quote',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component',
    hasScssFile: true,
  },
  {
    name: 'Em',
    status: 'updated',
    category: 'Typography',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Em',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component',
    hasScssFile: true,
  },
  {
    name: 'Strong',
    status: 'updated',
    category: 'Typography',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Strong',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component',
    hasScssFile: true,
  },
  {
    name: 'Kbd',
    status: 'updated',
    category: 'Typography',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Kbd',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, simple wrapper with size mapping, BEM refactoring completed',
    hasScssFile: true,
  },

  {
    name: 'Button',
    status: 'updated',
    category: 'Buttons',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Button',
    lastUpdated: '2025-11-20',
    notes: 'Updated to match example-app version',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'IconButton',
    status: 'updated',
    category: 'Buttons',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'IconButton',
    lastUpdated: '2025-01-27',
    notes:
      'Created wrapper component over Button with isIconOnly=true, supports all Button variants, colors and sizes',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'ButtonGroup',
    status: 'updated',
    category: 'Buttons',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Component that groups Button components together, forcing a common variant and modifying border styles for visual grouping. Colors remain controlled by individual buttons.',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },

  {
    name: 'Card',
    status: 'updated',
    category: 'Cards',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Card',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, BEM refactoring completed (including CardHeader classes, boolean modifiers fixed)',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },

  {
    name: 'Badge',
    status: 'updated',
    category: 'Badges',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Badge',
    lastUpdated: '2025-01-27',
    notes:
      'Updated to match example-app version, added dashed variant and feature color, using colorUtils',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },

  {
    name: 'TextField',
    status: 'updated',
    category: 'Forms',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'TextField',
    lastUpdated: '2025-01-27',
    notes: 'Updated to match example-app version, using HelpText component',
    hasScssFile: true,
  },
  {
    name: 'TextArea',
    status: 'updated',
    category: 'Forms',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'TextArea',
    lastUpdated: '2025-01-27',
    notes: 'Updated to match example-app version, using HelpText component',
    hasScssFile: true,
  },
  {
    name: 'Select',
    status: 'updated',
    category: 'Forms',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Select',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using list-item__* classes, updated MultiSelect structure, BEM refactoring completed (boolean modifiers fixed)',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'Checkbox',
    status: 'updated',
    category: 'Forms',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Checkbox',
    lastUpdated: '2025-01-27',
    notes:
      'Updated to match example-app version, using useThemeContext and Flex from @/components/ui',
    hasScssFile: true,
  },
  {
    name: 'Radio',
    status: 'updated',
    category: 'Forms',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Radio',
    lastUpdated: '2025-01-28',
    notes: "Created wrapper component with 'use client' directive, BEM refactoring completed",
    hasScssFile: true,
    bemRefactored: true,
  },
  {
    name: 'RadioGroup',
    status: 'updated',
    category: 'Forms',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'RadioGroup',
    lastUpdated: '2025-01-28',
    notes: "Created wrapper component with 'use client' directive, BEM refactoring completed",
    hasScssFile: true,
    bemRefactored: true,
  },
  {
    name: 'Switch',
    status: 'updated',
    category: 'Forms',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Switch',
    lastUpdated: '2025-01-27',
    notes: 'Updated to match example-app version, using useThemeContext and resolveColor function',
    hasScssFile: true,
  },
  {
    name: 'Slider',
    status: 'updated',
    category: 'Forms',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Slider',
    lastUpdated: '2025-01-28',
    notes: "Created wrapper component with 'use client' directive, BEM refactoring completed",
    hasScssFile: true,
  },
  {
    name: 'Label',
    status: 'updated',
    category: 'Forms',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Label',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, wrapper for Radix Label, BEM refactoring completed',
    hasScssFile: true,
  },

  {
    name: 'Tabs',
    status: 'updated',
    category: 'Navigation',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Tabs',
    lastUpdated: '2025-01-28',
    notes:
      "Created to match example-app version, added 'use client' directive, using useThemeContext from @radix-ui/themes, created design system page, BEM refactoring completed (boolean modifiers fixed)",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'TabNav',
    status: 'updated',
    category: 'Navigation',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'TabNav',
    lastUpdated: '2025-01-28',
    notes:
      "Created to match example-app version, added 'use client' directive, created design system page, BEM refactoring completed",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'Link',
    status: 'updated',
    category: 'Navigation',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Link',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using ComponentPropsWithoutRef, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'Breadcrumb',
    status: 'updated',
    category: 'Navigation',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Breadcrumb',
    lastUpdated: '2025-01-28',
    notes: 'Created to match example-app version, using Slot component, BEM refactoring completed',
    hasScssFile: true,
  },

  {
    name: 'Dialog',
    status: 'updated',
    category: 'Overlays',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Dialog',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, added Header/Body/Footer components, fullscreen support, size none, migrated styles, created design system page, BEM refactoring completed',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'AlertDialog',
    status: 'updated',
    category: 'Overlays',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'AlertDialog',
    lastUpdated: '2025-01-28',
    notes:
      "Created to match example-app version, added 'use client' directive, created design system page, BEM refactoring completed",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'Popover',
    status: 'updated',
    category: 'Overlays',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Popover',
    lastUpdated: '2025-01-28',
    notes:
      'Created to match example-app version, compound component with Root, Trigger, Content, Close, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'HoverCard',
    status: 'updated',
    category: 'Overlays',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'HoverCard',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using ComponentPropsWithoutRef, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'Tooltip',
    status: 'updated',
    category: 'Overlays',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Tooltip',
    lastUpdated: '2025-01-28',
    notes: 'Updated to match example-app version, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'DropdownMenu',
    status: 'updated',
    category: 'Overlays',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'DropdownMenu',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, added asChild support for Sub components, BEM refactoring completed',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'ContextMenu',
    status: 'updated',
    category: 'Overlays',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'ContextMenu',
    lastUpdated: '2025-01-28',
    notes:
      "Created wrapper component with 'use client' directive, supports all Radix UI ContextMenu features, created design system page, BEM refactoring completed",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },

  {
    name: 'Table',
    status: 'updated',
    category: 'Data Display',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Table',
    lastUpdated: '2025-01-28',
    notes:
      "Updated to match example-app version, added 'use client' directive, migrated styles to _table.scss, created design system page, BEM refactoring completed (boolean modifiers fixed)",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'Avatar',
    status: 'updated',
    category: 'Data Display',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Avatar',
    lastUpdated: '2025-11-20',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'Progress',
    status: 'updated',
    category: 'Data Display',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Progress',
    lastUpdated: '2025-01-27',
    notes:
      'Updated to match example-app version, using HelpText component, ProgressBar exported as alias',
    hasScssFile: true,
  },
  {
    name: 'ProgressCircle',
    status: 'updated',
    category: 'Data Display',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'ProgressCircle',
    lastUpdated: '2025-01-28',
    notes: 'Created to match example-app version, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'Skeleton',
    status: 'updated',
    category: 'Data Display',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Skeleton',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using ComponentPropsWithoutRef, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'Spinner',
    status: 'updated',
    category: 'Data Display',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Spinner',
    lastUpdated: '2025-01-28',
    notes: 'Created wrapper component, BEM refactoring completed',
    hasScssFile: true,
  },

  {
    name: 'Separator',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Separator',
    lastUpdated: '2025-01-28',
    notes: 'Updated to match example-app version, alias for Divider, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'Divider',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Divider',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using useThemeContext and resolveColorUtil from colorUtils, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'VisuallyHidden',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'VisuallyHidden',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component',
    hasScssFile: true,
  },
  {
    name: 'Portal',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Portal',
    lastUpdated: '2025-01-27',
    notes: "Created wrapper component with 'use client' directive",
    hasScssFile: true,
  },
  {
    name: 'AccessibleIcon',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'AccessibleIcon',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component',
    hasScssFile: true,
  },
  {
    name: 'Reset',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Reset',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component',
    hasScssFile: true,
  },
  {
    name: 'Slot',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Slot',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component with Slot and Slottable exports',
    hasScssFile: true,
  },
  {
    name: 'AspectRatio',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'AspectRatio',
    lastUpdated: '2025-01-27',
    notes: 'Created wrapper component',
    hasScssFile: true,
  },
  {
    name: 'List',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'List',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, BEM refactoring completed (boolean modifiers fixed)',
    hasScssFile: true,
  },
  {
    name: 'ListItem',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'ListItem',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, polymorphic component using Flex, BEM refactoring completed (boolean modifiers fixed)',
    hasScssFile: true,
  },
  {
    name: 'Callout',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'Callout',
    lastUpdated: '2025-01-28',
    notes:
      'Created with simple and advanced API, using resolveColor from colorUtils, Flex and Text from @/components/ui, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'DataList',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'DataList',
    lastUpdated: '2025-01-28',
    notes:
      "Created to match example-app version, using Separator from @/components/ui, added 'use client' directive, added styles and design system page, BEM refactoring completed",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'CheckboxCards',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'CheckboxCards',
    lastUpdated: '2025-01-28',
    notes:
      "Created wrapper component with 'use client' directive, created styles and design system page, BEM refactoring completed",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'CheckboxGroup',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'CheckboxGroup',
    lastUpdated: '2025-01-28',
    notes:
      "Created wrapper component with 'use client' directive, created styles and design system page, BEM refactoring completed",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'RadioCards',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'RadioCards',
    lastUpdated: '2025-01-28',
    notes:
      "Created wrapper component with 'use client' directive, created styles and design system page, BEM refactoring completed",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'SegmentedControl',
    status: 'updated',
    category: 'Other',
    group: 'radix-ui',
    isWrapper: true,
    radixComponent: 'SegmentedControl',
    lastUpdated: '2025-01-28',
    notes:
      "Updated to match example-app version, added 'use client' directive, created styles and design system page, BEM refactoring completed (boolean modifiers fixed)",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },

  // UI Components (not Radix wrappers, not Smart)
  {
    name: 'Alert',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-27',
    notes:
      "Updated to match example-app version, added 'use client' directive, created styles and design system page",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'CopyToClipboard',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      "Created to match example-app version, added 'use client' directive, migrated styles, created design system page, BEM refactoring completed",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'DecorativeBox',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, verified styles, created design system page, BEM refactoring completed',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'EmptyContent',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes: 'Updated to match example-app version, BEM refactoring completed',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'FileIcon',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes: 'Updated to match example-app version, BEM refactoring completed',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'FileFormatIcon',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, styles migrated from example-app, BEM refactoring completed',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'HelpText',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using Text component, BEM refactoring completed (boolean modifiers fixed)',
    hasScssFile: true,
  },
  {
    name: 'Hint',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, BEM refactoring completed (boolean modifiers fixed)',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'IconBox',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes: 'Updated to match example-app version, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'PageHeader',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using Flex, Heading, Text from @/components/ui, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'ScrollArea',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, added scrollbars prop, added optional wrapContent prop (default false), unified location to @/components/ui, migrated styles including z-index, BEM refactoring completed',
    hasScssFile: true,
  },
  {
    name: 'Typography',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, using useThemeContext and resolveColorUtil from colorUtils, BEM refactoring completed (boolean modifiers fixed)',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'CountingNumber',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Animated number counter component using framer-motion. Supports decimal places, padding, custom separators, and viewport-based animations.',
    hasDesignSystemPage: true,
    hasScssFile: false,
  },
  {
    name: 'Toaster',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      "Created to match example-app version, added 'use client' directive, migrated styles. Note: requires sonner library to be installed, BEM refactoring completed",
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'DataCell',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, supports all 23 cell types including custom, BEM refactoring completed (boolean modifiers fixed)',
    hasScssFile: true,
  },
  {
    name: 'NewDataGrid',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-27',
    notes:
      'Updated to match example-app DataTable functionality, supports all DataCell types, skeleton loading, pagination, sorting, filtering',
    hasScssFile: true,
  },

  // Smart Components (with business logic)
  {
    name: 'StatusChip',
    status: 'updated',
    category: 'Smart Components',
    group: 'smart',
    lastUpdated: '2025-01-28',
    notes:
      'Updated to match example-app version, added bid entity type with review-bids statuses, fallback for unknown statuses, BEM refactoring completed',
    hasDesignSystemPage: true,
    hasScssFile: true,
  },
  {
    name: 'LanguageChip',
    status: 'updated',
    category: 'Smart Components',
    group: 'smart',
    lastUpdated: '2025-01-28',
    notes:
      'Language badge component replacing LocaleTag. Uses Badge component internally. TODO: Will be renamed to LocaleChip in the future.',
    hasDesignSystemPage: true,
    hasScssFile: false,
  },
  {
    name: 'Languages',
    status: 'updated',
    category: 'UI Components',
    group: 'ui',
    lastUpdated: '2025-01-28',
    notes:
      'Comprehensive language components showcase page. Includes LanguageSelect, LanguageMultiSelect, LanguagePair, LanguageChip, and LanguagesCell components for complete language selection and display system.',
    hasDesignSystemPage: true,
    hasScssFile: false,
  },
  {
    name: 'AssignmentTypeBadge',
    status: 'updated',
    category: 'Smart Components',
    group: 'smart',
    lastUpdated: '2025-01-27',
    notes: 'Smart component with assignment type logic',
    hasScssFile: true,
  },
  {
    name: 'ProjectPriorityBadge',
    status: 'updated',
    category: 'Smart Components',
    group: 'smart',
    lastUpdated: '2025-01-27',
    notes: 'Smart component with project priority logic',
    hasScssFile: true,
  },
  {
    name: 'MethodologyBadge',
    status: 'updated',
    category: 'Smart Components',
    group: 'smart',
    lastUpdated: '2025-01-27',
    notes: 'Smart component with methodology logic',
    hasScssFile: true,
  },
];

// Create Radix UI components list (components that exist in Radix but may not have wrappers)
const RADIX_COMPONENTS_DATA: ComponentStatus[] = RADIX_UI_COMPONENTS.map((name) => {
  // Check if we have a wrapper for this Radix component
  const wrapper = COMPONENTS_DATA.find(
    (c) => c.radixComponent === name || (c.name === name && c.isWrapper),
  );

  return {
    name,
    status: (wrapper ? 'updated' : 'not-started') as ComponentStatus['status'],
    category: 'Radix UI Components',
    group: 'radix-ui' as const,
    isWrapper: false,
    radixComponent: name,
    hasScssFile: hasScssFile(name),
    notes: wrapper ? `Wrapper: ${wrapper.name}` : 'No wrapper yet',
  };
}).filter((component) => {
  // Only include Radix components that don't already exist in COMPONENTS_DATA as wrappers
  return !COMPONENTS_DATA.some((c) => c.name === component.name && c.isWrapper);
});

// Combine all components
const ALL_COMPONENTS: ComponentStatus[] = [...COMPONENTS_DATA, ...RADIX_COMPONENTS_DATA];

function getStatusBadge(status: ComponentStatus['status']) {
  switch (status) {
    case 'updated':
      return (
        <Badge color='success' variant='soft' size='small'>
          <IconCheck size={12} style={{ marginRight: '4px' }} />
          Updated
        </Badge>
      );
    case 'pending':
      return (
        <Badge color='warning' variant='soft' size='small'>
          <IconClock size={12} style={{ marginRight: '4px' }} />
          Pending
        </Badge>
      );
    case 'not-started':
      return (
        <Badge color='gray' variant='soft' size='small'>
          <IconX size={12} style={{ marginRight: '4px' }} />
          Not Started
        </Badge>
      );
  }
}

function getGroupBadge(group: ComponentStatus['group']) {
  switch (group) {
    case 'radix-ui':
      return (
        <Badge color='blue' variant='soft' size='small'>
          Radix UI
        </Badge>
      );
    case 'ui':
      return (
        <Badge color='purple' variant='soft' size='small'>
          UI
        </Badge>
      );
    case 'smart':
      return (
        <Badge color='orange' variant='soft' size='small'>
          Smart
        </Badge>
      );
  }
}

function getComponentPagePath(componentName: string): string | null {
  // Special mappings for components with non-standard naming
  const specialMappings: Record<string, string> = {
    DataList: 'datalist',
  };

  // Check if there's a special mapping first
  if (specialMappings[componentName]) {
    const mappedName = specialMappings[componentName];
    if (DESIGN_SYSTEM_PAGES.includes(mappedName)) {
      return `/design-system/${mappedName}`;
    }
  }

  // Convert camelCase/PascalCase to kebab-case
  // e.g., "SegmentedControl" -> "segmented-control", "DataList" -> "data-list"
  const pageName = componentName
    .replace(/\//g, '-') // Replace slashes with dashes
    .replace(/([a-z])([A-Z])/g, '$1-$2') // Add dash between lowercase and uppercase
    .toLowerCase();

  if (DESIGN_SYSTEM_PAGES.includes(pageName)) {
    return `/design-system/${pageName}`;
  }
  return null;
}

export default function DesignSystemIndexPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<'all' | 'radix-ui' | 'ui' | 'smart'>('all');

  const filteredComponents = useMemo(() => {
    let filtered = ALL_COMPONENTS;

    // Filter by group
    if (selectedGroup !== 'all') {
      filtered = filtered.filter((c) => c.group === selectedGroup);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.notes?.toLowerCase().includes(query) ||
          c.category.toLowerCase().includes(query),
      );
    }

    return filtered.sort((a, b) => {
      // Sort by group first, then by name
      if (a.group !== b.group) {
        const groupOrder = { 'radix-ui': 0, ui: 1, smart: 2 };
        return groupOrder[a.group] - groupOrder[b.group];
      }
      return a.name.localeCompare(b.name);
    });
  }, [searchQuery, selectedGroup]);

  const stats = useMemo(() => {
    const updated = ALL_COMPONENTS.filter((c) => c.status === 'updated').length;
    const pending = ALL_COMPONENTS.filter((c) => c.status === 'pending').length;
    const notStarted = ALL_COMPONENTS.filter((c) => c.status === 'not-started').length;
    const total = ALL_COMPONENTS.length;
    const withPages = ALL_COMPONENTS.filter((c) => c.hasDesignSystemPage).length;
    const withScss = ALL_COMPONENTS.filter((c) => c.hasScssFile).length;
    const radixComponents = ALL_COMPONENTS.filter((c) => c.group === 'radix-ui').length;
    const uiComponents = ALL_COMPONENTS.filter((c) => c.group === 'ui').length;
    const smartComponents = ALL_COMPONENTS.filter((c) => c.group === 'smart').length;
    const wrappers = ALL_COMPONENTS.filter((c) => c.isWrapper).length;
    const bemRefactored = ALL_COMPONENTS.filter((c) => c.bemRefactored).length;
    const withScssForBem = ALL_COMPONENTS.filter((c) => c.hasScssFile).length;
    const bemProgress = withScssForBem > 0 ? Math.round((bemRefactored / withScssForBem) * 100) : 0;

    return {
      updated,
      pending,
      notStarted,
      total,
      withPages,
      withScss,
      radixComponents,
      uiComponents,
      smartComponents,
      wrappers,
      bemRefactored,
      bemProgress,
      progress: Math.round((updated / total) * 100),
    };
  }, []);

  return (
    <Container pt='4' pb='4' size='expand'>
      <Section>
        <Flex direction='column' gap='6'>
          <div>
            <Heading size='large' className='mb-2'>
              Design System - Component Overview
            </Heading>
            <Text size='2' color='gray'>
              Overview of all components in the design system. Includes Radix UI components, UI
              components, and Smart components with business logic.
            </Text>
          </div>

          {/* Statistics Cards */}
          <Flex gap='4' wrap='wrap'>
            <Card style={{ flex: '1', minWidth: '200px' }}>
              <CardContent>
                <Flex direction='column' gap='2'>
                  <Text size='1' color='gray'>
                    Total Components
                  </Text>
                  <Text size='5' weight='bold'>
                    {stats.total}
                  </Text>
                </Flex>
              </CardContent>
            </Card>
            <Card style={{ flex: '1', minWidth: '200px' }}>
              <CardContent>
                <Flex direction='column' gap='2'>
                  <Text size='1' color='gray'>
                    Updated
                  </Text>
                  <Text size='5' weight='bold' color='success'>
                    {stats.updated}
                  </Text>
                </Flex>
              </CardContent>
            </Card>
            <Card style={{ flex: '1', minWidth: '200px' }}>
              <CardContent>
                <Flex direction='column' gap='2'>
                  <Text size='1' color='gray'>
                    Radix UI
                  </Text>
                  <Text size='5' weight='bold' color='blue'>
                    {stats.radixComponents}
                  </Text>
                </Flex>
              </CardContent>
            </Card>
            <Card style={{ flex: '1', minWidth: '200px' }}>
              <CardContent>
                <Flex direction='column' gap='2'>
                  <Text size='1' color='gray'>
                    UI Components
                  </Text>
                  <Text size='5' weight='bold' color='purple'>
                    {stats.uiComponents}
                  </Text>
                </Flex>
              </CardContent>
            </Card>
            <Card style={{ flex: '1', minWidth: '200px' }}>
              <CardContent>
                <Flex direction='column' gap='2'>
                  <Text size='1' color='gray'>
                    Smart Components
                  </Text>
                  <Text size='5' weight='bold' color='orange'>
                    {stats.smartComponents}
                  </Text>
                </Flex>
              </CardContent>
            </Card>
            <Card style={{ flex: '1', minWidth: '200px' }}>
              <CardContent>
                <Flex direction='column' gap='2'>
                  <Text size='1' color='gray'>
                    Wrappers
                  </Text>
                  <Text size='5' weight='bold' color='primary'>
                    {stats.wrappers}
                  </Text>
                </Flex>
              </CardContent>
            </Card>
            <Card style={{ flex: '1', minWidth: '200px' }}>
              <CardContent>
                <Flex direction='column' gap='2'>
                  <Text size='1' color='gray'>
                    With SCSS
                  </Text>
                  <Text size='5' weight='bold' color='teal'>
                    {stats.withScss}
                  </Text>
                </Flex>
              </CardContent>
            </Card>
            <Card style={{ flex: '1', minWidth: '200px' }}>
              <CardContent>
                <Flex direction='column' gap='2'>
                  <Text size='1' color='gray'>
                    BEM Refactored
                  </Text>
                  <Text size='5' weight='bold' color='indigo'>
                    {stats.bemRefactored}
                  </Text>
                  <Text size='1' color='gray'>
                    {stats.bemProgress}%
                  </Text>
                </Flex>
              </CardContent>
            </Card>
            <Card style={{ flex: '1', minWidth: '200px' }}>
              <CardContent>
                <Flex direction='column' gap='2'>
                  <Text size='1' color='gray'>
                    With Demo Pages
                  </Text>
                  <Text size='5' weight='bold' color='primary'>
                    {stats.withPages}
                  </Text>
                </Flex>
              </CardContent>
            </Card>
          </Flex>

          {/* Demo Pages */}
          <Card>
            <CardHeader cardTitle='Demo Pages' divider />
            <CardContent>
              <Flex gap='3' wrap='wrap'>
                <Link href='/design-system/form-components'>
                  <Button
                    size='small'
                    variant='soft'
                    color='primary'
                    startIcon={<IconExternalLink />}
                  >
                    Form Components (includes date inputs)
                  </Button>
                </Link>
                <Link href='/design-system/date-picker'>
                  <Button
                    size='small'
                    variant='soft'
                    color='primary'
                    startIcon={<IconExternalLink />}
                  >
                    Date Picker
                  </Button>
                </Link>
              </Flex>
            </CardContent>
          </Card>

          {/* Search and Filters */}
          <Card>
            <CardContent>
              <Flex direction='column' gap='4'>
                <Flex gap='4' align='center' wrap='wrap'>
                  <Flex style={{ flex: '1', minWidth: '300px' }}>
                    <TextField
                      placeholder='Search components...'
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      startSlot={<IconSearch size={16} />}
                    />
                  </Flex>
                  <Flex gap='2' align='center'>
                    <Text size='2' weight='medium'>
                      Filter by group:
                    </Text>
                    <SegmentedControl
                      value={selectedGroup}
                      onValueChange={(value) => setSelectedGroup(value as typeof selectedGroup)}
                      items={[
                        { label: 'All', value: 'all' },
                        { label: 'Radix UI', value: 'radix-ui' },
                        { label: 'UI', value: 'ui' },
                        { label: 'Smart', value: 'smart' },
                      ]}
                    />
                  </Flex>
                </Flex>
                <Text size='1' color='gray'>
                  Showing {filteredComponents.length} of {ALL_COMPONENTS.length} components
                </Text>
              </Flex>
            </CardContent>
          </Card>

          {/* Components Table */}
          <Card>
            <CardHeader cardTitle='Components' divider />
            <CardContent>
              <div className='overflow-x-auto'>
                <Table.Root columns='2fr 1fr 1fr 0.8fr 2fr 1fr' noScrollArea>
                  <Table.Header>
                    <Table.Row>
                      <Table.HeaderCell>Component</Table.HeaderCell>
                      <Table.HeaderCell>Group</Table.HeaderCell>
                      <Table.HeaderCell>Wrapper</Table.HeaderCell>
                      <Table.HeaderCell>Status</Table.HeaderCell>
                      <Table.HeaderCell>Notes</Table.HeaderCell>
                      <Table.HeaderCell style={{ textAlign: 'center' }}>Actions</Table.HeaderCell>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {filteredComponents.map((component) => {
                      const pagePath = getComponentPagePath(component.name);
                      return (
                        <Table.Row key={component.name}>
                          <Table.Cell>
                            <Text size='2' weight='medium'>
                              {component.name}
                            </Text>
                          </Table.Cell>
                          <Table.Cell>{getGroupBadge(component.group)}</Table.Cell>
                          <Table.Cell>
                            {component.group === 'radix-ui' ? (
                              component.isWrapper ? (
                                <Badge color='success' variant='soft' size='small'>
                                  Yes
                                </Badge>
                              ) : (
                                <Badge color='gray' variant='soft' size='small'>
                                  No
                                </Badge>
                              )
                            ) : (
                              <Text size='2' color='gray'>
                                -
                              </Text>
                            )}
                          </Table.Cell>
                          <Table.Cell>{getStatusBadge(component.status)}</Table.Cell>
                          <Table.Cell>
                            <Text
                              size='1'
                              color='gray'
                              style={{
                                maxWidth: '200px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {component.notes || '-'}
                            </Text>
                          </Table.Cell>
                          <Table.Cell style={{ textAlign: 'center' }}>
                            {pagePath ? (
                              <Link href={pagePath}>
                                <Button
                                  size='small'
                                  variant='soft'
                                  color='primary'
                                  startIcon={<IconExternalLink />}
                                >
                                  View
                                </Button>
                              </Link>
                            ) : (
                              <Text size='1' color='gray'>
                                -
                              </Text>
                            )}
                          </Table.Cell>
                        </Table.Row>
                      );
                    })}
                  </Table.Body>
                </Table.Root>
              </div>
            </CardContent>
          </Card>

          {/* Legend */}
          <Card>
            <CardHeader cardTitle='Legend' divider />
            <CardContent>
              <Flex direction='column' gap='3'>
                <Flex gap='3' align='center'>
                  <Badge color='success' variant='soft' size='small'>
                    <IconCheck size={12} style={{ marginRight: '4px' }} />
                    Updated
                  </Badge>
                  <Text size='2'>
                    Component successfully migrated and updated in frontend-hermes
                  </Text>
                </Flex>
                <Flex gap='3' align='center'>
                  <Badge color='warning' variant='soft' size='small'>
                    <IconClock size={12} style={{ marginRight: '4px' }} />
                    Pending
                  </Badge>
                  <Text size='2'>Component is in progress or requires review</Text>
                </Flex>
                <Flex gap='3' align='center'>
                  <Badge color='gray' variant='soft' size='small'>
                    <IconX size={12} style={{ marginRight: '4px' }} />
                    Not Started
                  </Badge>
                  <Text size='2'>Component has not been migrated or updated yet</Text>
                </Flex>
                <Flex gap='3' align='center'>
                  <Badge color='blue' variant='soft' size='small'>
                    Radix UI
                  </Badge>
                  <Text size='2'>Radix UI component or wrapper</Text>
                </Flex>
                <Flex gap='3' align='center'>
                  <Badge color='purple' variant='soft' size='small'>
                    UI
                  </Badge>
                  <Text size='2'>UI component (not a Radix wrapper, not Smart)</Text>
                </Flex>
                <Flex gap='3' align='center'>
                  <Badge color='orange' variant='soft' size='small'>
                    Smart
                  </Badge>
                  <Text size='2'>Smart component with business logic</Text>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Flex>
      </Section>
    </Container>
  );
}
