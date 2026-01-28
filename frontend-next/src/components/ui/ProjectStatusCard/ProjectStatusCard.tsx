'use client';

import { IconFileText, IconTrendingUp, IconTypography } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React, { useMemo } from 'react';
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
import { Card, CardContent, CardHeader, CardTitle, StatusChip } from '@/components/ui';
import { getStatusChartStyles, getStatusOrder } from '@/components/ui/StatusChip/config';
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

export const ProjectStatusCard: React.FC<ProjectStatusCardProps> = ({ projects, totalCount }) => {
  const router = useRouter();
  const accentColor = useAccentColor();

  // Calculate daily cumulative projects for last 90 days by creation date
  const dailyCumulativeProjects = useMemo(() => {
    if (projects.length === 0) return [];

    const today = new Date();
    const ninetyDaysAgo = new Date(today);
    ninetyDaysAgo.setDate(today.getDate() - 90);
    ninetyDaysAgo.setHours(0, 0, 0, 0);

    const dailyData = [];

    // Generate data points for each day in the last 90 days
    for (let i = 0; i <= 90; i++) {
      const currentDate = new Date(ninetyDaysAgo);
      currentDate.setDate(ninetyDaysAgo.getDate() + i);
      currentDate.setHours(23, 59, 59, 999); // End of day

      // Calculate cumulative projects created up to this date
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

    interface ProjectWithCreatedAt {
      createdAt?: string | Date;
      created_at?: string | Date;
    }
    console.log('Daily cumulative projects data:', {
      totalProjects: projects.length,
      projectsWithDates: projects.filter((p): p is Project => {
        const projectWithDate = p as ProjectWithCreatedAt;
        return !!(projectWithDate.createdAt || projectWithDate.created_at);
      }).length,
      firstProject: projects[0]
        ? {
            id: projects[0].id,
            createdAt: projects[0].createdAt,
            created_at: (projects[0] as ProjectWithCreatedAt).created_at,
          }
        : null,
      dataPoints: dailyData.length,
      lastDataPoint: dailyData[dailyData.length - 1],
    });

    return dailyData;
  }, [projects]);

  // Calculate project status breakdown for donut chart
  const projectStatusData = useMemo((): ProjectStatusData[] => {
    const statusCounts: Record<string, number> = {};
    let totalProjects = 0;

    projects.forEach((project) => {
      const status = project.statusLabel || project.status || 'TODO';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
      totalProjects++;
    });

    return Object.entries(statusCounts)
      .map(([statusId, count]) => {
        const chartStyles = getStatusChartStyles(statusId, 'project', accentColor);

        return {
          status: statusId,
          count,
          percentage: totalProjects > 0 ? Math.round((count / totalProjects) * 100) : 0,
          order: getStatusOrder(statusId, 'project'),
          fill: chartStyles.fill,
          stroke: chartStyles.stroke,
          strokeWidth: chartStyles.strokeWidth,
          strokeDasharray: chartStyles.strokeDasharray,
        };
      })
      .sort((a, b) => a.order - b.order); // Sort by STATUS_CONFIG order
  }, [projects, accentColor]);

  // Calculate project statistics
  const projectStats = useMemo(() => {
    interface FileWithWordCount {
      word_count?: number | string;
    }
    const totalFiles = projects.reduce((sum, project) => {
      // Count files from parameters.files_to_translate
      const filesToTranslate = project.parameters?.files_to_translate?.length || 0;
      const referenceFiles = project.parameters?.reference_files?.length || 0;
      return sum + filesToTranslate + referenceFiles;
    }, 0);

    const totalWords = projects.reduce((sum, project) => {
      // Sum word counts from files_to_translate
      const filesToTranslateWords =
        (project.parameters?.files_to_translate as FileWithWordCount[] | undefined)?.reduce(
          (fileSum, file) => {
            return fileSum + (Number(file.word_count) || 0);
          },
          0,
        ) || 0;

      // Sum word counts from reference_files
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

  return (
    <Card style={{ flexGrow: 0 }}>
      <CardHeader>
        <CardTitle
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            transition: 'color 0.2s ease',
          }}
          onClick={() => router.push('/projects')}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-9)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--gray-12)')}
        >
          <IconTrendingUp size={20} />
          Project Status (recent 100)
        </CardTitle>
      </CardHeader>
      <CardContent style={{ padding: '16px' }}>
        {projectStatusData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ color: 'var(--gray-10)' }}>No project data available</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Project Statistics Panels */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
              }}
            >
              {/* Total Projects */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px',
                  background: 'var(--accent-2)',
                  borderRadius: '8px',
                  border: '1px solid var(--accent-6)',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '24px',
                      fontWeight: 600,
                      color: 'var(--accent-11)',
                      marginBottom: '4px',
                    }}
                  >
                    {totalCount ?? projectStats.totalProjects}
                  </div>
                  <div
                    style={{
                      fontSize: '14px',
                      color: 'var(--accent-10)',
                    }}
                  >
                    Total Projects
                  </div>
                </div>
                <IconTrendingUp size={32} style={{ color: 'var(--accent-9)' }} />
              </div>

              {/* Total Files */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px',
                  background: 'var(--green-2)',
                  borderRadius: '8px',
                  border: '1px solid var(--green-6)',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '24px',
                      fontWeight: 600,
                      color: 'var(--green-11)',
                      marginBottom: '4px',
                    }}
                  >
                    {projectStats.totalFiles}
                  </div>
                  <div
                    style={{
                      fontSize: '14px',
                      color: 'var(--green-10)',
                    }}
                  >
                    Total Files
                  </div>
                </div>
                <IconFileText size={32} style={{ color: 'var(--green-9)' }} />
              </div>

              {/* Total Words */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px',
                  background: 'var(--green-2)',
                  borderRadius: '8px',
                  border: '1px solid var(--green-6)',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '24px',
                      fontWeight: 600,
                      color: 'var(--green-11)',
                      marginBottom: '4px',
                    }}
                  >
                    {projectStats.totalWords.toLocaleString()}
                  </div>
                  <div
                    style={{
                      fontSize: '14px',
                      color: 'var(--green-10)',
                    }}
                  >
                    Total Words
                  </div>
                </div>
                <IconTypography size={32} style={{ color: 'var(--green-9)' }} />
              </div>
            </div>

            {/* Donut Chart and Badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Badges in a vertical column - LEFT */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  flex: 1,
                }}
              >
                {projectStatusData.map((item, index) => (
                  <div
                    key={item.status}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '4px 0',
                      animation: `fadeInScale 0.8s ease-out ${index * 0.1}s both`,
                      cursor: 'pointer',
                      transition: 'transform 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateX(4px)';

                      // Show hover content in donut center
                      const defaultContent = document.getElementById('donut-center-default');
                      const hoverContent = document.getElementById('donut-center-hover');
                      const hoverCount = document.getElementById('hover-count');
                      const hoverPercentage = document.getElementById('hover-percentage');
                      const hoverStatus = document.getElementById('hover-status');

                      if (
                        defaultContent &&
                        hoverContent &&
                        hoverCount &&
                        hoverPercentage &&
                        hoverStatus
                      ) {
                        defaultContent.style.opacity = '0';
                        hoverContent.style.opacity = '1';
                        hoverCount.textContent = item.count.toString();
                        hoverPercentage.textContent = item.percentage.toString();
                        hoverStatus.textContent = item.status;
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateX(0)';

                      // Show default content in donut center
                      const defaultContent = document.getElementById('donut-center-default');
                      const hoverContent = document.getElementById('donut-center-hover');

                      if (defaultContent && hoverContent) {
                        defaultContent.style.opacity = '1';
                        hoverContent.style.opacity = '0';
                      }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1 }}>
                      <StatusChip status={item.status} entityType='project' size='small' />
                    </div>
                    <span
                      style={{
                        fontSize: '12px',
                        color: 'var(--gray-10)',
                        fontWeight: '600',
                        marginLeft: '4px',
                      }}
                    >
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>

              {/* Donut Chart - RIGHT */}
              <div
                style={{
                  width: '180px',
                  height: '180px',
                  animation: 'fadeInScale 1.2s ease-out',
                  position: 'relative',
                  flexShrink: 0,
                }}
              >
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
                        // Show hover content
                        const defaultContent = document.getElementById('donut-center-default');
                        const hoverContent = document.getElementById('donut-center-hover');
                        const hoverCount = document.getElementById('hover-count');
                        const hoverPercentage = document.getElementById('hover-percentage');
                        const hoverStatus = document.getElementById('hover-status');

                        if (
                          defaultContent &&
                          hoverContent &&
                          hoverCount &&
                          hoverPercentage &&
                          hoverStatus &&
                          data
                        ) {
                          const statusData = data as ProjectStatusData;
                          defaultContent.style.opacity = '0';
                          hoverContent.style.opacity = '1';
                          hoverCount.textContent = String(statusData.count);
                          hoverPercentage.textContent = String(statusData.percentage);
                          hoverStatus.textContent = statusData.status;
                        }
                      }}
                      onMouseLeave={() => {
                        // Show default content
                        const defaultContent = document.getElementById('donut-center-default');
                        const hoverContent = document.getElementById('donut-center-hover');

                        if (defaultContent && hoverContent) {
                          defaultContent.style.opacity = '1';
                          hoverContent.style.opacity = '0';
                        }
                      }}
                    >
                      {projectStatusData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.fill}
                          stroke={entry.stroke}
                          strokeWidth={entry.strokeWidth}
                          strokeDasharray={entry.strokeDasharray}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>

                {/* Center Content - Default State */}
                <div
                  id='donut-center-default'
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    transition: 'opacity 0.2s ease',
                  }}
                >
                  <div
                    style={{
                      fontSize: '24px',
                      fontWeight: 600,
                      color: 'var(--gray-12)',
                    }}
                  >
                    {totalCount ?? projectStats.totalProjects}
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--gray-10)',
                    }}
                  >
                    Projects
                  </div>
                </div>

                {/* Center Content - Hover State */}
                <div
                  id='donut-center-hover'
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    opacity: 0,
                    transition: 'opacity 0.2s ease',
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      fontSize: '16px',
                      fontWeight: 600,
                      color: 'var(--gray-12)',
                      marginBottom: '2px',
                    }}
                  >
                    <span id='hover-count'>0</span> (<span id='hover-percentage'>0</span>%)
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      color: 'var(--gray-10)',
                    }}
                  >
                    <span id='hover-status'>Status</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Daily Cumulative Projects Line Chart - Last 90 Days */}
            {dailyCumulativeProjects.length > 0 && (
              <div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    color: 'var(--gray-12)',
                    marginBottom: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <IconTrendingUp size={16} />
                  Cumulative Projects - Last 90 Days
                </div>
                <div style={{ height: '120px' }}>
                  <ResponsiveContainer width='100%' height='100%'>
                    <LineChart data={dailyCumulativeProjects}>
                      <CartesianGrid strokeDasharray='3 3' stroke='var(--gray-4)' />
                      <XAxis
                        dataKey='label'
                        stroke='var(--gray-10)'
                        fontSize={10}
                        tick={{ fill: 'var(--gray-10)' }}
                        interval={Math.floor(90 / 6)} // Show ~6-7 labels across 90 days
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
                              <div
                                style={{
                                  background: 'var(--gray-1)',
                                  border: '1px solid var(--gray-6)',
                                  borderRadius: '6px',
                                  padding: '8px 12px',
                                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                                  fontSize: '12px',
                                }}
                              >
                                <div
                                  style={{
                                    fontWeight: '600',
                                    color: 'var(--gray-12)',
                                    marginBottom: '4px',
                                  }}
                                >
                                  {String(label)}
                                </div>
                                <div style={{ color: 'var(--gray-10)' }}>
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

export default ProjectStatusCard;
