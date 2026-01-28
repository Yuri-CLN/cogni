'use client';

import React from 'react';
import { getPriorityConfig } from '@/utils/statusConfig';

interface ProjectPriorityBadgeProps {
  priority?: string;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export const ProjectPriorityBadge: React.FC<ProjectPriorityBadgeProps> = ({
  priority,
  size = 'medium',
  className = '',
}) => {
  const config = getPriorityConfig(priority);
  const IconComponent = config.icon;

  // Size configurations
  const sizeConfig = {
    small: {
      container: '18px',
      icon: 12,
      fontSize: '11px',
      padding: '2px 6px',
    },
    medium: {
      container: '22px',
      icon: 14,
      fontSize: '12px',
      padding: '3px 8px',
    },
    large: {
      container: '26px',
      icon: 16,
      fontSize: '13px',
      padding: '4px 10px',
    },
  };

  const currentSize = sizeConfig[size];

  return (
    <div
      className={`project-priority-badge ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        height: currentSize.container,
        padding: currentSize.padding,
        borderRadius: '6px',
        fontSize: currentSize.fontSize,
        fontWeight: 500,
        color: config.color,
        backgroundColor: config.bgColor,
        border: `1px solid ${config.borderColor}`,
        transition: 'all 0.2s ease',
        whiteSpace: 'nowrap',
      }}
      title={`Priority: ${config.label}`}
    >
      <IconComponent
        size={currentSize.icon}
        style={{
          flexShrink: 0,
          color: config.color,
        }}
      />
      <span style={{ fontSize: currentSize.fontSize }}>{config.label}</span>
    </div>
  );
};

export default ProjectPriorityBadge;
