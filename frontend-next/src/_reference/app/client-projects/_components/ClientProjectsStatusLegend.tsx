'use client';

import React, { type CSSProperties, useMemo } from 'react';
import { getStatusConfig } from '@/utils/statusConfig';

type ProjectLike = {
  status?: string;
  custom_status?: string | { label?: string; name?: string } | null;
};

interface ClientProjectsStatusLegendProps {
  projects: ProjectLike[];
}

export function ClientProjectsStatusLegend({ projects }: ClientProjectsStatusLegendProps) {
  const legendItems = useMemo(() => {
    const statuses = new Set<string>();

    projects.forEach((project) => {
      const customStatusLabel =
        typeof project.custom_status === 'object'
          ? (project.custom_status?.label ?? project.custom_status?.name)
          : project.custom_status;
      const effectiveStatus = customStatusLabel || project.status;
      if (!effectiveStatus) return;

      const normalized = String(effectiveStatus).toUpperCase().replace(/[_-]/g, ' ').trim();
      if (normalized) statuses.add(normalized);
    });

    return Array.from(statuses)
      .map((status) => {
        const statusConfig = getStatusConfig(status);
        const StatusIcon = statusConfig.icon;
        return { status, statusConfig, StatusIcon };
      })
      .sort((a, b) => {
        const orderA = a.statusConfig.order || 999;
        const orderB = b.statusConfig.order || 999;
        if (orderA !== orderB) return orderA - orderB;
        return a.status.localeCompare(b.status);
      });
  }, [projects]);

  if (legendItems.length === 0) return null;

  return (
    <div className='client-projects-timeline__status-legend' role='list' aria-label='Status legend'>
      <span className='client-projects-timeline__status-legend-label'>Status Legend:</span>
      {legendItems.map(({ status, statusConfig, StatusIcon }) => (
        <span
          key={status}
          className='client-projects-timeline__status-legend-item'
          role='listitem'
          style={
            {
              ['--client-projects-status-legend-bg' as never]: statusConfig.bgColor,
              ['--client-projects-status-legend-color' as never]: statusConfig.color,
            } as CSSProperties
          }
        >
          <StatusIcon size={12} className='client-projects-timeline__status-legend-icon' />
          <span className='client-projects-timeline__status-legend-text'>{statusConfig.label}</span>
        </span>
      ))}
    </div>
  );
}
