'use client';

import {
  IconCheck,
  IconClipboardListFilled,
  IconFileDownloadFilled,
  IconFileTextFilled,
  IconUserFilled,
  IconMessageCircle,
  IconFileSearch,
} from '@tabler/icons-react';
import Link from 'next/link';
import React, { type FC, useMemo } from 'react';
import type { Project } from '@/types/projects';
import {
  Card,
  CardContent,
  CardHeader,
  Flex,
  Grid,
  IconBox,
  Text,
} from '@/components/ui';
import { StatCard } from './StatCard';
import { useInterviews } from '@/hooks/useInterviews';
import { getStoredData, STORAGE_KEYS } from '@/lib/storage';
import { InterviewGuide } from '@/types/projects';

interface ProjectOverviewTabProps {
  project: Project;
  participantsCount: number;
}

export const ProjectOverviewTab: FC<ProjectOverviewTabProps> = ({
  project,
  participantsCount,
}) => {
  const { interviews } = useInterviews(project.id);
  
  // Check if interview guide exists
  const interviewGuide = useMemo(() => {
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, []);
    return guides.find(g => g.projectId === project.id && g.isActive) || null;
  }, [project.id]);
  
  // Calculate interview stats
  const completedInterviews = interviews.filter(i => i.status === 'completed').length;
  const totalInterviews = interviews.length;
  const completionPercentage = participantsCount > 0 
    ? Math.round((completedInterviews / participantsCount) * 100) 
    : 0;
  
  const stats = [
    {
      label: 'Scale Items',
      value: project.scale?.items.length || 0,
      icon: <IconFileTextFilled size={20} />,
      iconColor: 'accent' as const,
    },
    {
      label: 'Participants',
      value: participantsCount,
      icon: <IconUserFilled size={20} />,
      iconColor: 'accent' as const,
    },
    {
      label: 'Interviews',
      value: `${completedInterviews}/${totalInterviews}`,
      icon: <IconClipboardListFilled size={20} />,
      iconColor: 'accent' as const,
    },
    {
      label: 'Completion',
      value: `${completionPercentage}%`,
      icon: <IconFileDownloadFilled size={20} />,
      iconColor: 'accent' as const,
    },
  ];

  const quickActions = [
    {
      label: 'View/Edit Scale',
      icon: IconFileTextFilled,
      path: `/projects/${project.id}/setup`,
      hash: 'scale',
    },
    {
      label: 'Add Participant',
      icon: IconUserFilled,
      path: `/projects/${project.id}/participants`,
    },
    {
      label: 'Design Interview Guide',
      icon: IconClipboardListFilled,
      path: `/projects/${project.id}/interview-guide`,
    },
    {
      label: 'Conduct Interviews',
      icon: IconMessageCircle,
      path: `/projects/${project.id}/interviews`,
    },
    {
      label: 'Manage Evidence',
      icon: IconFileSearch,
      path: `/projects/${project.id}/evidence`,
    },
    {
      label: 'Manage Documents',
      icon: IconFileTextFilled,
      path: `/projects/${project.id}/setup`,
      hash: 'documents',
    },
  ];

  return (
    <Flex direction='column' gap='4' className='project-overview__tab' p='4'>
      {/* Stats Grid */}
      <Grid columns='4' gap='3' className='project-overview__stats-grid'>
        {stats.map((stat) => {
          const statLink = stat.label === 'Scale Items' 
            ? `/projects/${project.id}/setup#scale`
            : stat.label === 'Participants'
            ? `/projects/${project.id}/participants`
            : stat.label === 'Interviews'
            ? `/projects/${project.id}/interviews`
            : undefined;
          
          if (statLink) {
            return (
              <Link 
                key={stat.label} 
                href={statLink} 
                style={{ textDecoration: 'none', display: 'block' }}
                className='project-overview__stat-link'
              >
                <div style={{ cursor: 'pointer', transition: 'all 0.2s' }} className='hover:shadow-md'>
                  <StatCard
                    icon={stat.icon}
                    label={stat.label}
                    value={stat.value}
                    iconColor={stat.iconColor}
                  />
                </div>
              </Link>
            );
          }
          
          return (
            <StatCard
              key={stat.label}
              icon={stat.icon}
              label={stat.label}
              value={stat.value}
              iconColor={stat.iconColor}
            />
          );
        })}
      </Grid>

      {/* Quick Actions */}
      <Flex direction='column' gap='3' className='project-overview__quick-actions'>
        <Text size='medium' weight='medium' className='project-overview__section-title'>
          Quick Actions
        </Text>
        <Grid columns='3' gap='3' className='project-overview__quick-actions-grid'>
          {quickActions.map((action) => {
            const Icon = action.icon;
            const href = action.hash ? `${action.path}#${action.hash}` : action.path;
            return (
              <Card
                key={action.label}
                asChild
                style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                className='project-overview__quick-action-card hover:shadow-md'
              >
                <Link
                  href={href}
                  style={{ textDecoration: 'none', display: 'block' }}
                  className='project-overview__quick-action-link'
                >
                  <CardContent>
                    <Flex direction='column' align='center' gap='2' p='4'>
                      <Icon size={32} style={{ color: 'var(--gray-7)' }} />
                      <Text size='small' weight='medium' style={{ textAlign: 'center' }}>
                        {action.label}
                      </Text>
                    </Flex>
                  </CardContent>
                </Link>
              </Card>
            );
          })}
        </Grid>
      </Flex>

      {/* Setup Progress */}
      <Card className='project-overview__setup-progress'>
        <CardHeader divider cardTitle='Setup Progress' className='project-overview__setup-progress-header' />
        <CardContent>
          <Flex direction='column' gap='3' p='2' className='project-overview__setup-progress-list'>
            <Flex align='center' gap='2' className='project-overview__setup-progress-item'>
              <IconCheck size={16} style={{ color: 'var(--green-9)' }} />
              <Text size='small'>Basic information configured</Text>
            </Flex>
            {project.scale ? (
              <Flex align='center' gap='2' className='project-overview__setup-progress-item'>
                <IconCheck size={16} style={{ color: 'var(--green-9)' }} />
                <Text size='small'>
                  Scale uploaded ({project.scale.items.length} items)
                </Text>
              </Flex>
            ) : (
              <Flex
                align='center'
                gap='2'
                style={{ color: 'var(--gray-7)' }}
                className='project-overview__setup-progress-item project-overview__setup-progress-item--pending'
              >
                <Text size='small'>○</Text>
                <Text size='small' color='gray'>
                  Concept document uploaded
                </Text>
              </Flex>
            )}
            <Flex align='center' gap='2' className='project-overview__setup-progress-item'>
              <IconCheck size={16} style={{ color: 'var(--green-9)' }} />
              <Text size='small'>
                Demographics configured ({project.demographicTemplate} template)
              </Text>
            </Flex>
            {interviewGuide ? (
              <Link 
                href={`/projects/${project.id}/interview-guide`}
                style={{ textDecoration: 'none' }}
              >
                <Flex
                  align='center'
                  gap='2'
                  className='project-overview__setup-progress-item'
                  style={{ cursor: 'pointer' }}
                >
                  <IconCheck size={16} style={{ color: 'var(--green-9)' }} />
                  <Text size='small'>Interview guide designed</Text>
                </Flex>
              </Link>
            ) : (
              <Link 
                href={`/projects/${project.id}/interview-guide`}
                style={{ textDecoration: 'none' }}
              >
                <Flex
                  align='center'
                  gap='2'
                  style={{ color: 'var(--gray-7)', cursor: 'pointer' }}
                  className='project-overview__setup-progress-item project-overview__setup-progress-item--pending'
                >
                  <Text size='small'>○</Text>
                  <Text size='small' color='gray'>
                    Interview guide designed
                  </Text>
                </Flex>
              </Link>
            )}
            <Link 
              href={`/projects/${project.id}/participants`}
              style={{ textDecoration: 'none' }}
            >
              <Flex
                align='center'
                gap='2'
                className='project-overview__setup-progress-item'
                style={{ 
                  cursor: 'pointer',
                  color: participantsCount >= 5 ? 'var(--green-9)' : 'var(--gray-7)'
                }}
              >
                {participantsCount >= 5 ? (
                  <IconCheck size={16} style={{ color: 'var(--green-9)' }} />
                ) : (
                  <Text size='small'>○</Text>
                )}
                <Text size='small' color={participantsCount >= 5 ? undefined : 'gray'}>
                  Participants registered ({participantsCount}/5 minimum recommended)
                </Text>
              </Flex>
            </Link>
          </Flex>
        </CardContent>
      </Card>
    </Flex>
  );
};
