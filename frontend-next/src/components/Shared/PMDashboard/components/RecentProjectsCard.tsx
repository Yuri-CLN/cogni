'use client';

import {
  IconArrowRight,
  IconBolt,
  IconCirclePlus,
  IconClock,
  IconFolder,
  IconWorld,
} from '@tabler/icons-react';
import React from 'react';
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  DataCell,
  EmptyContent,
  Flex,
  Grid,
  ListItem,
  LocaleTag,
  ScrollArea,
  StatusChip,
  Text,
  Tooltip,
  VisuallyHidden,
} from '@/components/ui';
import { getLocaleTooltipContent } from '@/components/ui/LanguageChip/localeTooltip';
import { PRESET_LOCALES } from '@/config/common';
import { ROUTES } from '@/constants/routes';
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
  return (
    <Card variant='contained' color='secondary' size='medium'>
      <CardHeader
        startSlot={<IconFolder />}
        cardTitle='Recent Projects'
        className='pm-dashboard__card-header'
        endSlot={
          <Button variant='text' size='small' asLink='next' href={ROUTES.PROJECTS}>
            View All Projects
          </Button>
        }
      />
      <Card variant='classic' disablePadding size='small'>
        {loading ? (
          <EmptyContent
            size='small'
            title='Loading projects...'
            state='info'
            icon={<IconFolder />}
          />
        ) : recentProjects.length === 0 ? (
          <EmptyContent
            size='small'
            title='No projects yet'
            description='Create your first project to get started.'
            icon={<IconFolder />}
          />
        ) : (
          <>
            <ScrollArea
              scrollbars='vertical'
              style={{ maxHeight: 'calc(100vh - 300px)', flex: 1 }}
              className='pm-dashboard__recent-projects-scroll'
            >
              <CardContent className='pm-dashboard__recent-projects-list'>
                {recentProjects.map((project) => {
                  const projectDate = getProjectDate(project);
                  const translateLocales = Array.isArray(project.translate)
                    ? project.translate
                    : [];
                  return (
                    <Card
                      key={project.id}
                      // className='pm-dashboard__recent-project-item'
                      // onClick={() => router.push(`${ROUTES.PROJECTS}/${project.id}`)}
                      asChild
                      variant='contained'
                      color='secondary'
                      size='small'
                    >
                      <ListItem
                        disableHoverEffect
                        primary={
                          <DataCell
                            type='project'
                            asLink='next'
                            underlinedLink
                            href={`${ROUTES.PROJECTS}/${project.id}`}
                            value={project.name || project.title || 'Untitled Project'}
                          />
                        }
                        secondaryProps={{ size: '3xsmall' }}
                        secondary={
                          <Grid
                            align='center'
                            gap='4'
                            style={{ gridTemplateColumns: 'auto auto auto ' }}
                          >
                            <DataCell type='id' size='3xsmall' value={project.id} />
                            <DataCell showIcon size='3xsmall' type='date' value={projectDate} />

                            <DataCell
                              maxVisible={5}
                              noWrapper
                              type='languages'
                              size='2xsmall'
                              variant='ghost'
                              color='secondary'
                              showIcon
                              value={translateLocales}
                              render={() => {
                                if (translateLocales.length === 0) {
                                  return (
                                    <Flex align='center' gap='1'>
                                      <IconWorld size={12} style={{ color: 'var(--gray-9)' }} />
                                      <Text as='span' size='3xsmall' color='textSecondary'>
                                        —
                                      </Text>
                                    </Flex>
                                  );
                                }

                                const maxVisible = 5;
                                const visible = translateLocales.slice(0, maxVisible);
                                const remaining = translateLocales.length - visible.length;

                                const isCustomLocale = (localeCode: string): boolean => {
                                  return !PRESET_LOCALES[localeCode as keyof typeof PRESET_LOCALES];
                                };

                                return (
                                  <Flex align='center' gap='1' wrap='wrap'>
                                    <IconWorld size={12} style={{ color: 'var(--gray-9)' }} />
                                    <Text as='span' size='3xsmall' color='textPrimary'>
                                      {visible.map((localeCode, idx) => {
                                        const custom = isCustomLocale(localeCode);

                                        return (
                                          <React.Fragment key={localeCode}>
                                            <Tooltip content={getLocaleTooltipContent(localeCode)}>
                                              <Text
                                                as='span'
                                                size='inherit'
                                                color={custom ? 'textSecondary' : 'textPrimary'}
                                                style={{
                                                  textDecoration: custom
                                                    ? 'underline dotted'
                                                    : 'none',
                                                  textUnderlineOffset: '2px',
                                                }}
                                              >
                                                {localeCode}
                                              </Text>
                                            </Tooltip>
                                            {idx < visible.length - 1 ? ', ' : ''}
                                          </React.Fragment>
                                        );
                                      })}
                                      {remaining > 0 ? (
                                        <Tooltip
                                          content={
                                            <Flex direction='column' gap='1'>
                                              {translateLocales
                                                .slice(maxVisible)
                                                .map((localeCode) => (
                                                  <div key={localeCode}>
                                                    {getLocaleTooltipContent(localeCode)}
                                                  </div>
                                                ))}
                                            </Flex>
                                          }
                                        >
                                          <Text as='span' size='inherit' color='textSecondary'>
                                            {` +${remaining}`}
                                          </Text>
                                        </Tooltip>
                                      ) : null}
                                    </Text>
                                  </Flex>
                                );
                              }}
                            />
                          </Grid>
                        }
                        endIcon={
                          <Flex>
                            <Flex align='center' gap='2'>
                              <StatusChip
                                status={
                                  project.customStatus?.label ||
                                  project.statusLabel ||
                                  project.status
                                }
                                entityType='project'
                                size='small'
                              />{' '}
                            </Flex>
                          </Flex>
                        }
                      >
                        <VisuallyHidden>
                          {/* Project Title and Status */}
                          <div className='pm-dashboard__recent-project-header'>
                            <div className='pm-dashboard__recent-project-title'></div>
                          </div>
                          {/* Target Locales */}
                          {project.translate && project.translate.length > 0 && (
                            <div className='pm-dashboard__recent-project-locales'>
                              {project.translate.map((locale, index) => (
                                <LocaleTag key={index} localeCode={locale} size='small' />
                              ))}
                            </div>
                          )}
                          {/* ID and Last Update on same row */}
                          <div className='pm-dashboard__recent-project-footer'>
                            <span className='pm-dashboard__recent-project-id'></span>
                            {projectDate && (
                              <div className='pm-dashboard__recent-project-date'>
                                <IconClock size={10} />
                                {formatRelativeTime(projectDate)}
                              </div>
                            )}
                          </div>
                        </VisuallyHidden>
                      </ListItem>
                    </Card>
                  );
                })}
              </CardContent>
            </ScrollArea>

            <CardFooter className='pm-dashboard__recent-projects-actions'>
              <Button
                fullWidth
                variant='outlined'
                size='small'
                asLink='next'
                href={ROUTES.PROJECTS}
                endIcon={<IconArrowRight />}
              >
                View All Projects
              </Button>
              <VisuallyHidden>
                <Button
                  variant='contained'
                  size='medium'
                  color='primary'
                  startIcon={<IconCirclePlus />}
                  onClick={onCreateProject}
                  style={{ flex: 1 }}
                >
                  Create New Project
                </Button>
                <Button
                  variant='contained'
                  size='medium'
                  color='success'
                  startIcon={<IconBolt />}
                  onClick={onTranslateNow}
                  style={{ flex: 1 }}
                >
                  Translate Now
                </Button>
              </VisuallyHidden>
            </CardFooter>
          </>
        )}
      </Card>
    </Card>
  );
};
