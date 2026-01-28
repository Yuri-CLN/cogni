'use client';

import { IconChartPie } from '@tabler/icons-react';
import clsx from 'clsx';
import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import type { StatusDistributionItem } from '../hooks/useProjectsDashboard';
import { CardHeader, EmptyContent, StatusChip } from '@/components/ui';

interface ProjectsStatusDistributionProps {
  statusDistribution: StatusDistributionItem[];
  totalProjects: number;
  filter: string | null;
  onStatusClick: (status: string) => void;
}

interface HoverState {
  status: string;
  count: number;
  percentage: number;
}

export function ProjectsStatusDistribution({
  statusDistribution,
  totalProjects,
  filter,
  onStatusClick,
}: ProjectsStatusDistributionProps) {
  const [hoverState, setHoverState] = useState<HoverState | null>(null);
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

  const handleStatusHover = (item: StatusDistributionItem) => {
    setHoveredStatus(item.status);
    setHoverState({
      status: item.status,
      count: item.count,
      percentage: item.percentage,
    });
  };

  const handleStatusLeave = () => {
    setHoveredStatus(null);
    setHoverState(null);
  };

  const handleChartHover = (data: StatusDistributionItem | null) => {
    if (data) {
      setHoveredStatus(data.status);
      setHoverState({
        status: data.status,
        count: data.count,
        percentage: data.percentage,
      });
    } else {
      setHoveredStatus(null);
      setHoverState(null);
    }
  };

  if (statusDistribution.length === 0) {
    return (
      <div className='client-dashboard__section'>
        <CardHeader size='xsmall' cardTitle='Status Distribution' />
        <EmptyContent
          icon={<IconChartPie />}
          withIconBox
          tagline='No data available'
          size='small'
        />
      </div>
    );
  }

  return (
    <div className='client-dashboard__section'>
      <CardHeader size='xsmall' cardTitle='Status Distribution' />

      <div className='client-dashboard__status-distribution'>
        {/* Interactive donut chart using Recharts - LEFT */}
        <div className='client-dashboard__donut-chart'>
          <ResponsiveContainer width='100%' height='100%'>
            <PieChart>
              <Pie
                data={statusDistribution as unknown as Array<Record<string, unknown>>}
                cx='50%'
                cy='50%'
                innerRadius={55}
                outerRadius={80}
                paddingAngle={2}
                dataKey='count'
                animationDuration={1000}
                animationBegin={0}
                onMouseEnter={(data) => {
                  if (data) {
                    const statusData = data as StatusDistributionItem;
                    handleChartHover(statusData);
                  }
                }}
                onMouseLeave={() => handleChartHover(null)}
              >
                {statusDistribution.map((entry, index) => {
                  // Apply opacity based on hover state
                  // Hovered status: 100% opacity, others: 50% opacity
                  const isHovered = hoveredStatus === entry.status;
                  const opacity = hoveredStatus === null ? 1 : isHovered ? 1 : 0.5;

                  // Convert fill color to rgba if it's a CSS variable, or add opacity
                  // For CSS variables, we'll use fillOpacity prop
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.fill}
                      stroke={entry.stroke}
                      strokeWidth={entry.strokeWidth}
                      strokeDasharray={entry.strokeDasharray}
                      fillOpacity={opacity}
                      strokeOpacity={opacity}
                    />
                  );
                })}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* Center Content - Default State */}
          <div
            className={clsx(
              'client-dashboard__donut-center',
              'client-dashboard__donut-center_default',
              hoverState && 'client-dashboard__donut-center--hidden',
            )}
            style={{ opacity: hoverState ? 0 : 1 }}
          >
            <div className='client-dashboard__donut-center-number'>{totalProjects}</div>
            <div className='client-dashboard__donut-center-label'>
              {filter ? 'Filtered' : 'Total'}
            </div>
          </div>

          {/* Center Content - Hover State */}
          <div
            className={clsx(
              'client-dashboard__donut-center',
              'client-dashboard__donut-center_hover',
              !hoverState && 'client-dashboard__donut-center--hidden',
            )}
            style={{ opacity: hoverState ? 1 : 0 }}
          >
            <div className='client-dashboard__donut-center-hover-number'>
              {hoverState ? (
                <>
                  {hoverState.count} ({hoverState.percentage}%)
                </>
              ) : (
                <>0 (0%)</>
              )}
            </div>
            <div className='client-dashboard__donut-center-hover-label'>
              {hoverState?.status || 'Status'}
            </div>
          </div>
        </div>

        {/* Badges in a vertical column - RIGHT */}
        <div className='client-dashboard__status-list'>
          {statusDistribution.map((item) => (
            <div
              key={item.status}
              className='client-dashboard__status-item'
              onMouseEnter={() => handleStatusHover(item)}
              onMouseLeave={handleStatusLeave}
              onClick={() => onStatusClick(item.status.toLowerCase())}
            >
              <div className='client-dashboard__status-item-content'>
                <StatusChip status={item.status} entityType='project' size='xsmall' />
              </div>
              <span className='client-dashboard__status-item-count'>{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
