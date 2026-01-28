'use client';

import {
  IconArrowBack,
  IconArrowBackUpDouble,
  IconArrowsJoin2,
  IconCircleCheck,
  IconDatabase,
  IconEyeCheck,
  IconFileText,
  IconHelpCircle,
  IconLanguageKatakana,
  IconMessage2,
  IconSettings,
  IconStar,
  IconTextScan2,
  IconTransfer,
  IconUpload,
} from '@tabler/icons-react';
import React from 'react';
import { Badge } from '@/components/ui';
import type { AssignmentType } from '@/types/AppData';

interface AssignmentTypeBadgeProps {
  assignmentType?: string | AssignmentType | { value: string; name?: string };
  size?: 'xsmall' | 'small' | 'medium' | 'large';
  iconOnly?: boolean;
}

const assignmentTypeConfig = {
  assignment_translation: {
    label: 'Translation',
    color: 'blue' as const,
    icon: IconLanguageKatakana,
  },
  assignment_translation_review: {
    label: 'Review',
    color: 'orange' as const,
    icon: IconEyeCheck,
  },
  assignment_document_parsing: {
    label: 'Parsing',
    color: 'green' as const,
    icon: IconTextScan2,
  },
  assignment_project_management: {
    label: 'PM',
    color: 'secondary' as const,
    icon: IconSettings,
  },
  assignment_delivery: {
    label: 'Delivery',
    color: 'gray' as const,
    icon: IconUpload,
  },
  assignment_communication: {
    label: 'Communication',
    color: 'teal' as const,
    icon: IconMessage2,
  },
  assignment_qa: {
    label: 'QA',
    color: 'red' as const,
    icon: IconCircleCheck,
  },
  assignment_translation_scoring: {
    label: 'Scoring',
    color: 'warning' as const,
    icon: IconStar,
  },
  assignment_other: {
    label: 'Other',
    color: 'gray' as const,
    icon: IconHelpCircle,
  },
  assignment_translation_reconciliation: {
    label: 'Reconciliation',
    color: 'info' as const,
    icon: IconArrowsJoin2,
  },
  assignment_data_etl: {
    label: 'Data ETL',
    color: 'teal' as const,
    icon: IconDatabase,
  },
  assignment_backward_resolution: {
    label: 'Backward Resolution',
    color: 'success' as const,
    icon: IconArrowBackUpDouble,
  },
  assignment_backward_translation: {
    label: 'Backward Translation',
    color: 'primary' as const,
    icon: IconArrowBack,
  },
  assignment_backward_review: {
    label: 'Backward Review',
    color: 'error' as const,
    icon: IconTransfer,
  },
};

export const AssignmentTypeBadge: React.FC<AssignmentTypeBadgeProps> = ({
  assignmentType,
  size = 'small',
  iconOnly = false,
}) => {
  if (!assignmentType) {
    const iconSize = size === 'xsmall' ? 10 : size === 'small' ? 12 : size === 'medium' ? 14 : 16;

    if (iconOnly) {
      return (
        <Badge
          color='gray'
          size={size}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IconFileText size={iconSize} />
        </Badge>
      );
    }

    return (
      <Badge color='gray' size={size} startIcon={<IconFileText size={iconSize} />}>
        Unknown
      </Badge>
    );
  }

  // Extract the string value from assignmentType (handle both string and object formats)
  const typeValue =
    typeof assignmentType === 'string'
      ? assignmentType
      : assignmentType && typeof assignmentType === 'object' && 'value' in assignmentType
        ? String((assignmentType as { value: unknown }).value)
        : 'unknown';

  const config = assignmentTypeConfig[typeValue as keyof typeof assignmentTypeConfig];

  if (!config) {
    // For new object format, prefer using the name if available
    const objName =
      assignmentType && typeof assignmentType === 'object' && 'name' in assignmentType
        ? (assignmentType as { name?: unknown }).name
        : undefined;
    const objLabel =
      assignmentType && typeof assignmentType === 'object' && 'label' in assignmentType
        ? (assignmentType as { label?: unknown }).label
        : undefined;
    const displayName =
      typeof assignmentType === 'string'
        ? typeValue.replace('assignment_', '').replace(/_/g, ' ')
        : typeof objName === 'string' && objName.trim()
          ? objName
          : typeof objLabel === 'string' && objLabel.trim()
            ? objLabel
            : typeValue.replace('assignment_', '').replace(/_/g, ' ');

    const iconSize = size === 'xsmall' ? 10 : size === 'small' ? 12 : size === 'medium' ? 14 : 16;

    if (iconOnly) {
      return (
        <Badge
          color='gray'
          size={size}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IconFileText size={iconSize} />
        </Badge>
      );
    }

    return (
      <Badge color='gray' size={size} startIcon={<IconFileText size={iconSize} />}>
        {displayName}
      </Badge>
    );
  }

  const IconComponent = config.icon;

  // For icon-only mode, use the same Badge component but with icon as children
  if (iconOnly) {
    return (
      <Badge
        color={config.color}
        size={size}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <IconComponent
          size={size === 'xsmall' ? 10 : size === 'small' ? 12 : size === 'medium' ? 14 : 16}
        />
      </Badge>
    );
  }

  return (
    <Badge
      color={config.color}
      size={size}
      startIcon={
        <IconComponent
          size={size === 'xsmall' ? 10 : size === 'small' ? 12 : size === 'medium' ? 14 : 16}
        />
      }
    >
      {config.label}
    </Badge>
  );
};

export default AssignmentTypeBadge;
