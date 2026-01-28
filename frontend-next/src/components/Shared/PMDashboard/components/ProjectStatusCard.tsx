'use client';

import { IconFileText, IconTrendingUp, IconTypography } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button, Card, CardContent, CardHeader, EmptyContent, StatusChip } from '@/components/ui';
import { getStatusChartStyles, getStatusOrder } from '@/components/ui/StatusChip/config';
import { ROUTES } from '@/constants/routes';
import { useAccentColor } from '@/hooks/useAccentColor';
import { type Project } from '@/types/AppData';

interface ProjectStatusData {
  status: string;
  count: number;
  percentage: number;
  order: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
}

interface ProjectStatusCardProps {
  projects: Project[];
  totalCount?: number;
}

interface HoverState {
  status: string;
  count: number;
  percentage: number;
}

export const ProjectStatusCard: React.FC<ProjectStatusCardProps> = ({ projects, totalCount }) => {
  const router = useRouter();
  const accentColor = useAccentColor();
  const [hoverState, setHoverState] = useState<HoverState | null>(null);
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

  // Calculate daily cumulative projects for last 90 days by creation date
  const dailyCumulativeProjects = useMemo(() => {
    if (projects.length === 0) return [];

    const today = new Date();
    const ninetyDaysAgo = new Date(today);
    ninetyDaysAgo.setDate(today.getDate() - 90);
    ninetyDaysAgo.setHours(0, 0, 0, 0);

    const dailyData = [];

    for (let i = 0; i <= 90; i++) {
      const currentDate = new Date(ninetyDaysAgo);
      currentDate.setDate(ninetyDaysAgo.getDate() + i);
      currentDate.setHours(23, 59, 59, 999);

      interface ProjectWithCreatedAt {
        createdAt?: string | Date;
        created_at?: string | Date;
      }
      const cumulativeCount = projects.filter((project): project is Project => {
        const projectWithDate = project as ProjectWithCreatedAt;
        const createdDate = projectWithDate.createdAt || projectWithDate.created_at;
        if (!createdDate) return false;
        const projectDate = new Date(createdDate);
        return projectDate <= currentDate;
      }).length;

      const dateLabel = currentDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });

      dailyData.push({
        date: currentDate.toISOString().split('T')[0],
        cumulativeProjects: cumulativeCount,
        label: dateLabel,
        dayIndex: i,
      });
    }

    return dailyData;
  }, [projects]);

  // Calculate project status breakdown for donut chart
  const projectStatusData = useMemo((): ProjectStatusData[] => {
    const statusCounts: Record<string, number> = {};
    const total = projects.length;

    projects.forEach((project) => {
      const status = project.statusLabel || project.status || 'TODO';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    return Object.entries(statusCounts)
      .map(([statusId, count]) => {
        const chartStyles = getStatusChartStyles(statusId, 'project', accentColor);

        return {
          status: statusId,
          count,
          percentage: total > 0 ? Math.round((count / total) * 100) : 0,
          order: getStatusOrder(statusId, 'project'),
          fill: chartStyles.fill,
          stroke: chartStyles.stroke,
          strokeWidth: chartStyles.strokeWidth,
          strokeDasharray: chartStyles.strokeDasharray,
        };
      })
      .sort((a, b) => a.order - b.order);
  }, [projects, accentColor]);

  // Calculate project statistics
  const projectStats = useMemo(() => {
    interface FileWithWordCount {
      word_count?: number | string;
    }
    const totalFiles = projects.reduce((sum, project) => {
      const filesToTranslate = project.parameters?.files_to_translate?.length || 0;
      const referenceFiles = project.parameters?.reference_files?.length || 0;
      return sum + filesToTranslate + referenceFiles;
    }, 0);

    const totalWords = projects.reduce((sum, project) => {
      const filesToTranslateWords =
        (project.parameters?.files_to_translate as FileWithWordCount[] | undefined)?.reduce(
          (fileSum, file) => {
            return fileSum + (Number(file.word_count) || 0);
          },
          0,
        ) || 0;

      const referenceFilesWords =
        (project.parameters?.reference_files as FileWithWordCount[] | undefined)?.reduce(
          (fileSum, file) => {
            return fileSum + (Number(file.word_count) || 0);
          },
          0,
        ) || 0;

      return sum + filesToTranslateWords + referenceFilesWords;
    }, 0);

    return {
      totalProjects: projects.length,
      totalFiles,
      totalWords,
    };
  }, [projects]);

  const handleStatusHover = (item: ProjectStatusData) => {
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

  const handleChartHover = (data: ProjectStatusData | null) => {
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

  return (
    <Card variant='contained' color='secondary' size='medium' style={{ flexGrow: 0 }}>
      <CardHeader
        startSlot={<IconTrendingUp />}
        cardTitle='Project Status (recent 100)'
        onClick={() => router.push(ROUTES.PROJECTS)}
        style={{ cursor: 'pointer' }}
        className='pm-dashboard__card-header'
        endSlot={
          <Button variant='text' size='small' asLink='next' href={ROUTES.PROJECTS}>
            View All Projects
          </Button>
        }
      />
      <CardContent>
        {projectStatusData.length === 0 ? (
          <EmptyContent
            size='small'
            title='No project data available'
            state='info'
            icon={<IconTrendingUp />}
          />
        ) : (
          <div className='pm-dashboard__project-status-content'>
            {/* Project Statistics Panels */}
            <div className='pm-dashboard__metrics-grid'>
              {/* Total Projects */}
              <div className='pm-dashboard__metric-card pm-dashboard__metric-card--accent'>
                <div className='pm-dashboard__metric-content'>
                  <div className='pm-dashboard__metric-value'>
                    {totalCount ?? projectStats.totalProjects}
                  </div>
                  <div className='pm-dashboard__metric-label'>Total Projects</div>
                </div>
                <IconTrendingUp size={32} className='pm-dashboard__metric-icon' />
              </div>

              {/* Total Files */}
              <div className='pm-dashboard__metric-card pm-dashboard__metric-card--green'>
                <div className='pm-dashboard__metric-content'>
                  <div className='pm-dashboard__metric-value'>{projectStats.totalFiles}</div>
                  <div className='pm-dashboard__metric-label'>Total Files</div>
                </div>
                <IconFileText size={32} className='pm-dashboard__metric-icon' />
              </div>

              {/* Total Words */}
              <div className='pm-dashboard__metric-card pm-dashboard__metric-card--green'>
                <div className='pm-dashboard__metric-content'>
                  <div className='pm-dashboard__metric-value'>
                    {projectStats.totalWords.toLocaleString()}
                  </div>
                  <div className='pm-dashboard__metric-label'>Total Words</div>
                </div>
                <IconTypography size={32} className='pm-dashboard__metric-icon' />
              </div>
            </div>

            {/* Donut Chart and Badges */}
            <div className='pm-dashboard__status-distribution'>
              {/* Donut Chart - RIGHT */}
              <div className='pm-dashboard__donut-chart'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={projectStatusData as unknown as Array<Record<string, unknown>>}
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
                          const statusData = data as ProjectStatusData;
                          handleChartHover(statusData);
                        }
                      }}
                      onMouseLeave={() => handleChartHover(null)}
                    >
                      {projectStatusData.map((entry, index) => {
                        const isHovered = hoveredStatus === entry.status;
                        const opacity = hoveredStatus === null ? 1 : isHovered ? 1 : 0.5;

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
                  className='pm-dashboard__donut-center pm-dashboard__donut-center_default'
                  style={{ opacity: hoverState ? 0 : 1 }}
                >
                  <div className='pm-dashboard__donut-center-number'>
                    {totalCount ?? projectStats.totalProjects}
                  </div>
                  <div className='pm-dashboard__donut-center-label'>Projects</div>
                </div>

                {/* Center Content - Hover State */}
                <div
                  className='pm-dashboard__donut-center pm-dashboard__donut-center_hover'
                  style={{ opacity: hoverState ? 1 : 0 }}
                >
                  <div className='pm-dashboard__donut-center-hover-number'>
                    {hoverState ? (
                      <>
                        {hoverState.count} ({hoverState.percentage}%)
                      </>
                    ) : (
                      <>0 (0%)</>
                    )}
                  </div>
                  <div className='pm-dashboard__donut-center-hover-label'>
                    {hoverState?.status || 'Status'}
                  </div>
                </div>
              </div>

              {/* Badges in a vertical column - LEFT */}
              <div className='pm-dashboard__status-list'>
                {projectStatusData.map((item) => (
                  <div
                    key={item.status}
                    className={`pm-dashboard__status-item ${hoveredStatus === item.status ? 'pm-dashboard__status-item--hovered' : ''}`}
                    onMouseEnter={() => handleStatusHover(item)}
                    onMouseLeave={handleStatusLeave}
                  >
                    <div className='pm-dashboard__status-item-content'>
                      <StatusChip status={item.status} entityType='project' size='xsmall' />
                    </div>
                    <span className='pm-dashboard__status-item-count'>{item.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Daily Cumulative Projects Line Chart - Last 90 Days */}
            {dailyCumulativeProjects.length > 0 && (
              <div className='pm-dashboard__line-chart-section'>
                <div className='pm-dashboard__line-chart-title'>
                  <IconTrendingUp size={16} />
                  Cumulative Projects - Last 90 Days
                </div>
                <div className='pm-dashboard__line-chart-container'>
                  <ResponsiveContainer width='100%' height='100%'>
                    <LineChart data={dailyCumulativeProjects}>
                      <CartesianGrid strokeDasharray='3 3' stroke='var(--gray-4)' />
                      <XAxis
                        dataKey='label'
                        stroke='var(--gray-10)'
                        fontSize={10}
                        tick={{ fill: 'var(--gray-10)' }}
                        interval={Math.floor(90 / 6)}
                      />
                      <YAxis
                        stroke='var(--gray-10)'
                        fontSize={11}
                        tick={{ fill: 'var(--gray-10)' }}
                      />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length && payload[0]) {
                            const firstPayload = payload[0] as { value?: number } | undefined;
                            const value = firstPayload?.value;
                            return (
                              <div className='pm-dashboard__tooltip'>
                                <div className='pm-dashboard__tooltip-title'>{String(label)}</div>
                                <div className='pm-dashboard__tooltip-value'>
                                  {value !== undefined ? String(value) : '0'} cumulative projects
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Line
                        type='monotone'
                        dataKey='cumulativeProjects'
                        stroke='var(--accent-9)'
                        strokeWidth={2}
                        dot={{ fill: 'var(--accent-9)', strokeWidth: 1, r: 2 }}
                        activeDot={{
                          r: 4,
                          stroke: 'var(--accent-9)',
                          strokeWidth: 2,
                          fill: 'var(--accent-2)',
                        }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
