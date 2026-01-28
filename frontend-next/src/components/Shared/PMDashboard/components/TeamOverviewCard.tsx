'use client';

import { IconActivity, IconUserPlus, IconUsers, IconWorld } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import type { PMDashboardMetrics, UserLanguageBreakdown } from '../hooks/usePMDashboard';
import { Button, Card, CardContent, CardHeader, LocaleTag } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

interface TeamOverviewCardProps {
  users: unknown[];
  metrics: PMDashboardMetrics;
  userLanguageBreakdown: UserLanguageBreakdown[];
  projectLanguageBreakdown: UserLanguageBreakdown[];
}

const INDIGO_COLORS = [
  'var(--indigo-1)',
  'var(--indigo-2)',
  'var(--indigo-3)',
  'var(--indigo-4)',
  'var(--indigo-5)',
  'var(--indigo-6)',
  'var(--indigo-7)',
  'var(--indigo-8)',
  'var(--indigo-9)',
  'var(--indigo-10)',
];

interface LanguageBarProps {
  breakdown: UserLanguageBreakdown[];
  type: 'user' | 'project';
}

function LanguageBar({ breakdown, type }: LanguageBarProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (breakdown.length === 0) return null;

  return (
    <div className='pm-dashboard__language-breakdown'>
      {/* Tags Above Bar */}
      <div className='pm-dashboard__language-tags'>
        {breakdown.map((item, index) => {
          const startPosition = breakdown.slice(0, index).reduce((sum, d) => sum + d.percentage, 0);

          return (
            <div
              key={`tag-${item.language}-${type}`}
              className={`pm-dashboard__language-tag ${hoveredIndex === index ? 'pm-dashboard__language-tag--visible' : ''}`}
              style={{
                left: `${startPosition + item.percentage / 2}%`,
              }}
            >
              <LocaleTag localeCode={item.languageCode} size='small' />
            </div>
          );
        })}
      </div>

      {/* Bar Chart */}
      <div className='pm-dashboard__language-bar'>
        {breakdown.map((item, index) => {
          const startPosition = breakdown.slice(0, index).reduce((sum, d) => sum + d.percentage, 0);

          return (
            <div
              key={`segment-${item.language}-${type}`}
              className={`pm-dashboard__language-segment ${hoveredIndex === index ? 'pm-dashboard__language-segment--hovered' : ''}`}
              style={{
                left: `${startPosition}%`,
                width: `${Math.max(item.percentage, 1)}%`,
                background: INDIGO_COLORS[index % INDIGO_COLORS.length],
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          );
        })}
      </div>

      {/* Numbers and Percentages Below Bar */}
      <div className='pm-dashboard__language-labels'>
        {breakdown.map((item, index) => {
          const startPosition = breakdown.slice(0, index).reduce((sum, d) => sum + d.percentage, 0);

          return (
            <div
              key={`label-${item.language}-${type}`}
              className='pm-dashboard__language-label'
              style={{
                left: `${startPosition + item.percentage / 2}%`,
              }}
            >
              <div className='pm-dashboard__language-count'>{item.count}</div>
              <div className='pm-dashboard__language-percentage'>{item.percentage}%</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const TeamOverviewCard: React.FC<TeamOverviewCardProps> = ({
  metrics,
  userLanguageBreakdown,
  projectLanguageBreakdown,
}) => {
  const router = useRouter();

  return (
    <Card variant='contained' color='secondary' size='medium' style={{ flexGrow: 0 }}>
      <CardHeader
        startSlot={<IconUsers />}
        cardTitle='Team Overview'
        onClick={() => router.push(ROUTES.USERS)}
        style={{ cursor: 'pointer' }}
        className='pm-dashboard__card-header'
        endSlot={
          <Button variant='text' size='small' asLink='next' href={ROUTES.USERS}>
            View All Users
          </Button>
        }
      />
      <CardContent>
        <div className='pm-dashboard__team-content'>
          {/* User Statistics Row */}
          <div className='pm-dashboard__metrics-grid'>
            {/* Total Users */}
            <div className='pm-dashboard__metric-card pm-dashboard__metric-card--accent'>
              <div className='pm-dashboard__metric-content'>
                <div className='pm-dashboard__metric-value'>{metrics.totalUsers}</div>
                <div className='pm-dashboard__metric-label'>Total Users</div>
              </div>
              <IconUsers size={32} className='pm-dashboard__metric-icon' />
            </div>

            {/* Active Users */}
            <div className='pm-dashboard__metric-card pm-dashboard__metric-card--green'>
              <div className='pm-dashboard__metric-content'>
                <div className='pm-dashboard__metric-value'>{metrics.activeUsers}</div>
                <div className='pm-dashboard__metric-label'>Active Users</div>
              </div>
              <IconActivity size={32} className='pm-dashboard__metric-icon' />
            </div>

            {/* New Users */}
            <div className='pm-dashboard__metric-card pm-dashboard__metric-card--green'>
              <div className='pm-dashboard__metric-content'>
                <div className='pm-dashboard__metric-value'>{metrics.newUsers}</div>
                <div className='pm-dashboard__metric-label'>New Users</div>
              </div>
              <IconUserPlus size={32} className='pm-dashboard__metric-icon' />
            </div>
          </div>

          {/* Language Breakdown - Team and Project Languages */}
          <div className='pm-dashboard__languages-section'>
            {/* Team Languages */}
            <Card size='small' className='pm-dashboard__language-group' variant='classic'>
              <CardHeader
                size='xsmall'
                startSlot={<IconWorld />}
                className='pm-dashboard__language-title'
                cardTitle='Team Languages'
              />
              <LanguageBar breakdown={userLanguageBreakdown} type='user' />
            </Card>

            {/* Project Languages */}
            <Card size='small' className='pm-dashboard__language-group' variant='classic'>
              <CardHeader
                size='xsmall'
                startSlot={<IconWorld />}
                cardTitle='Project Languages'
                className='pm-dashboard__language-title'
              />
              <LanguageBar breakdown={projectLanguageBreakdown} type='project' />
            </Card>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
