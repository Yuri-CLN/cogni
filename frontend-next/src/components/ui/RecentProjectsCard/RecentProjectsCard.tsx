'use client';

import { IconBolt, IconCirclePlus, IconClock, IconFolder } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyContent,
  LocaleTag,
  StatusChip,
} from '@/components/ui';
import { type Project } from '@/types/AppData';
import { formatRelativeTime } from '@/utils/dateUtils';

type ProjectWithSnakeCase = Project & {
  updated_at?: string;
  last_change?: string;
};

const getProjectDate = (project: Project): string | undefined => {
  const projectWithSnakeCase = project as ProjectWithSnakeCase;
  return (
    project.updatedAt ||
    project.lastChange ||
    projectWithSnakeCase.updated_at ||
    projectWithSnakeCase.last_change
  );
};

interface RecentProjectsCardProps {
  recentProjects: Project[];
  loading: boolean;
  onCreateProject: () => void;
  onTranslateNow: () => void;
}

export const RecentProjectsCard: React.FC<RecentProjectsCardProps> = ({
  recentProjects,
  loading,
  onCreateProject,
  onTranslateNow,
}) => {
  const router = useRouter();

  return (
    <Card>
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
          <IconFolder size={20} />
          Recent Projects
        </CardTitle>
      </CardHeader>
      <CardContent style={{ padding: '16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ color: 'var(--gray-10)' }}>Loading projects...</div>
          </div>
        ) : recentProjects.length === 0 ? (
          <EmptyContent
            size='small'
            title='No projects yet'
            description='Create your first project to get started.'
            icon={<IconFolder />}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', height: '100%' }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                maxHeight: 'calc(100vh - 300px)',
                overflowY: 'auto',
                paddingRight: '4px',
              }}
            >
              {recentProjects.map((project) => (
                <div
                  key={project.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '8px',
                    background: 'var(--gray-2)',
                    borderRadius: '6px',
                    border: '1px solid var(--gray-6)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onClick={() => router.push(`/projects/${project.id}`)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--gray-3)';
                    e.currentTarget.style.borderColor = 'var(--gray-7)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--gray-2)';
                    e.currentTarget.style.borderColor = 'var(--gray-6)';
                  }}
                >
                  {/* Project Title and Status */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                      gap: '8px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 600,
                        color: 'var(--gray-12)',
                        flex: 1,
                      }}
                    >
                      {project.name || project.title || 'Untitled Project'}
                    </div>
                    <StatusChip
                      entityType='project'
                      status={
                        project.customStatus?.label ||
                        project.statusLabel ||
                        project.status ||
                        'TODO'
                      }
                      size='medium'
                    />
                  </div>

                  {/* Target Locales */}
                  {project.translate && project.translate.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4px',
                        marginBottom: '6px',
                      }}
                    >
                      {project.translate.map((locale, index) => (
                        <LocaleTag key={index} localeCode={locale} size='small' />
                      ))}
                    </div>
                  )}

                  {/* ID and Last Update on same row */}
                  <div
                    style={{
                      fontSize: '11px',
                      color: 'var(--gray-9)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>ID: {project.id}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <IconClock size={10} />
                      {(() => {
                        const date = getProjectDate(project);
                        return date ? formatRelativeTime(date) : 'Unknown';
                      })()}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexShrink: 0 }}>
              <Button
                variant='contained'
                size='medium'
                color='primary'
                startIcon={<IconCirclePlus size={18} />}
                onClick={onCreateProject}
                style={{ flex: 1 }}
              >
                Create New Project
              </Button>
              <Button
                variant='contained'
                size='medium'
                color='success'
                startIcon={<IconBolt size={18} />}
                onClick={onTranslateNow}
                style={{ flex: 1 }}
              >
                Translate Now
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentProjectsCard;
