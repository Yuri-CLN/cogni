'use client';

import { IconArrowRight, IconChevronRight, IconInbox } from '@tabler/icons-react';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  DataCell,
  EmptyContent,
  Flex,
  ListItem,
  StatusChip,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import type { IClientProjectData } from '@/services/queriesFn/clientProjectsFn';

interface RecentProjectsListProps {
  projects: IClientProjectData[];
  onProjectClick?: (projectId: number) => void;
}

export function RecentProjectsList({ projects, onProjectClick }: RecentProjectsListProps) {
  const router = useRouter();

  const handleProjectClick = (projectId: number) => {
    if (onProjectClick) {
      onProjectClick(projectId);
    } else {
      router.push(`${ROUTES.CLIENT_PROJECTS}/${projectId}`);
    }
  };

  return (
    <>
      <CardHeader size='small' cardTitle='Recent Projects' />
      <CardContent>
        {projects.length > 0 ? (
          <div className='client-dashboard__recent-list'>
            {projects.map((project) => (
              <Card size='small' key={project.id} variant='contained' color='secondary' asChild>
                <ListItem
                  size='2xsmall'
                  disableHoverEffect
                  className='client-dashboard__recent-item'
                  primary={
                    <DataCell
                      type='project'
                      truncate
                      href={`${ROUTES.CLIENT_PROJECTS}/${project.id}`}
                      underlinedLink
                      value={`PROJECT-${String(project.id).padStart(3, '0')}`}
                    />
                  }
                  secondary={project.title || project.subject || 'Untitled'}
                  endIcon={
                    <Flex gap='2' mr='-2'>
                      <Flex
                        align='center'
                        direction='column'
                        className={clsx(
                          'client-dashboard__recent-item-meta',
                          'client-dashboard__recent-item-meta-projects',
                        )}
                      >
                        <DataCell type='date' noWrapper value={project.updated_at} size='3xsmall' />
                        <StatusChip
                          size='xsmall'
                          entityType='project'
                          status={project.custom_status || project.status}
                        />
                      </Flex>
                      <Button
                        onClick={() => handleProjectClick(project.id)}
                        isIconOnly
                        variant='text'
                        size='medium'
                      >
                        <IconChevronRight />
                      </Button>
                    </Flex>
                  }
                />
              </Card>
            ))}
            <Button
              mt='2'
              size='small'
              asLink='next'
              variant='outlined'
              href={`${ROUTES.CLIENT_PROJECTS}`}
              endIcon={<IconArrowRight />}
            >
              Go to all Projects
            </Button>
          </div>
        ) : (
          <EmptyContent size='small' icon={<IconInbox />} withIconBox title='No recent projects' />
        )}
      </CardContent>
    </>
  );
}
