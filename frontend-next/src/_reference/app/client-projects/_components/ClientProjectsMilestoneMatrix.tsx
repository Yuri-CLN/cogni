'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Card,
  CardHeader,
  DataCell,
  Divider,
  Flex,
  LanguageChip,
  MethodologyBadge,
  Skeleton,
  Table,
  Tooltip,
} from '@/components/ui';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { ISO_3166_COUNTRIES } from '@/config/iso/countries';
import { api } from '@/lib/api';

interface ProjectFile {
  id: number;
  file_name?: string;
  name?: string;
  source_language?: string;
  target_languages?: string[];
  methodology?: string;
  file_uuid?: string;
}

interface Project {
  id: number;
  title: string;
  target_languages?: string[];
  // NOTE: timeline cards pass through API project objects; keep this loose on purpose.
  parameters?: Record<string, unknown>;
  custom_status?: string | { label?: string; name?: string };
  status?: string;
  priority?: string;
}

interface Milestone {
  id: number | string; // Can be number or UUID string
  milestone_id?: string | number; // Original milestone ID from timeline (for grouping)
  name: string;
  subject?: string;
  target_date?: string;
  due_date?: string;
  status?: string;
  custom_status?: string | { label?: string };
  custom_status_label?: string;
  custom_status_id?: number;
  milestone_status?: string;
  files?: (number | string)[]; // Can be numbers or UUID strings
  languages?: string[];
  task_id?: number;
  parameters?: {
    languages?: string[];
    files?: (number | string)[];
  };
}

interface MilestoneGroup {
  id: number | string; // Can be number or UUID string
  name: string;
  milestoneIds?: (number | string)[]; // Can be numbers or UUID strings
  files?: ProjectFile[];
  languages?: string[];
}

interface ProjectDataItem {
  milestones: Milestone[];
  milestone_groups: MilestoneGroup[];
  files: ProjectFile[];
  languages: string[];
  loading?: boolean;
}

interface ClientProjectsMilestoneMatrixProps {
  projects: Project[];
  filteredProjects?: Project[];
  enabled?: boolean;
}

const ClientProjectsMilestoneMatrix: React.FC<ClientProjectsMilestoneMatrixProps> = ({
  projects,
  filteredProjects,
  enabled = true,
}) => {
  const [projectsData, setProjectsData] = useState<Record<number, ProjectDataItem>>({});
  const [loading, setLoading] = useState(true);
  const loadedProjectsRef = useRef<Set<number>>(new Set());

  // Helper function to get country flag emoji from 2-letter code
  const getCountryFlag = (countryCode: string) => {
    if (!countryCode || countryCode.length !== 2) return '';
    const code = countryCode.toUpperCase();
    // Convert country code to flag emoji: A->\u{1F1E6} (regional indicator A)
    const flag = String.fromCodePoint(...code.split('').map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
    return flag;
  };

  // Helper function to get country name
  const getCountryName = (countryCode: string) => {
    if (!countryCode) return '';
    return (
      ISO_3166_COUNTRIES[countryCode.toUpperCase() as keyof typeof ISO_3166_COUNTRIES] ||
      countryCode.toUpperCase()
    );
  };

  // Initialize all projects with loading state (without resetting already-loaded data)
  useEffect(() => {
    if (projects.length > 0) {
      setProjectsData((prev) => {
        const next: Record<number, ProjectDataItem> = { ...prev };

        for (const project of projects) {
          const filesToTranslate =
            (project.parameters as { files_to_translate?: ProjectFile[] } | undefined)
              ?.files_to_translate ?? [];
          const languages = project.target_languages || [];

          const existing = prev[project.id];
          const alreadyLoaded = loadedProjectsRef.current.has(project.id);

          if (!existing) {
            // New project in the list.
            next[project.id] = {
              milestones: [],
              milestone_groups: [],
              files: filesToTranslate,
              languages,
              // If we already loaded it earlier (e.g. remount / re-render), don't go back to skeletons.
              loading: alreadyLoaded ? false : true,
            };
            continue;
          }

          // Existing project: keep loaded milestone data, only refresh derived props like files/languages.
          next[project.id] = {
            ...existing,
            files: filesToTranslate,
            languages,
            // Never flip back to loading if we already completed loading once.
            loading: alreadyLoaded ? false : existing.loading,
          };
        }

        return next;
      });
      setLoading(false);
    }
  }, [projects]);

  // Lazy load project data when it becomes visible or loads initially
  useEffect(() => {
    if (!enabled) return;

    const loadProjectData = async (projectId: number) => {
      // Skip if already loaded
      if (loadedProjectsRef.current.has(projectId)) {
        return;
      }

      // Check current state using functional update
      setProjectsData((prev) => {
        const projectData = prev[projectId];
        // Skip if already loaded or currently loading
        if (projectData?.milestones?.length > 0 || projectData?.loading === false) {
          loadedProjectsRef.current.add(projectId);
          return prev;
        }

        // Mark as loading
        return {
          ...prev,
          [projectId]: { ...prev[projectId], loading: true },
        };
      });

      try {
        console.log('🔄 Lazy loading milestones for project:', projectId);

        // Prefer client-projects milestones endpoint (role-friendly), fallback to /projects/:id/milestones
        const clientEndpoint = buildApiUrl(API_ENDPOINTS.CLIENT_PROJECT_MILESTONES, {
          projectId: String(projectId),
        });

        let milestonesResponse = await api.get<{
          milestones?: Milestone[];
          milestone_groups?: MilestoneGroup[];
        }>(clientEndpoint);

        if (
          (!milestonesResponse.success || !milestonesResponse.data) &&
          (milestonesResponse.status === 404 || milestonesResponse.status === 405)
        ) {
          milestonesResponse = await api.get<{
            milestones?: Milestone[];
            milestone_groups?: MilestoneGroup[];
          }>(buildApiUrl(`/hermes-api/v1/projects/${projectId}/milestones`));
        }

        if (!milestonesResponse.success || !milestonesResponse.data) {
          throw new Error(
            `Failed to fetch milestones: ${milestonesResponse.message || milestonesResponse.status}`,
          );
        }

        // Extract milestones and groups from response
        const responseData = milestonesResponse.data;
        const milestones: Milestone[] = responseData.milestones || [];
        const milestone_groups: MilestoneGroup[] = responseData.milestone_groups || [];

        // Mark as loaded
        loadedProjectsRef.current.add(projectId);

        // Update the specific project data
        setProjectsData((prev) => ({
          ...prev,
          [projectId]: {
            ...prev[projectId],
            milestones,
            milestone_groups,
            loading: false,
          },
        }));
      } catch (error) {
        console.error(`❌ Failed to fetch data for project ${projectId}:`, error);
        setProjectsData((prev) => ({
          ...prev,
          [projectId]: { ...prev[projectId], loading: false },
        }));
      }
    };

    // Load all projects initially (not really lazy, but shows loading state per project)
    if (projects.length > 0) {
      projects.forEach((project) => {
        void loadProjectData(project.id);
      });
    }
  }, [enabled, projects]);

  const projectsToRender = filteredProjects ?? projects;

  // TODO: Slavik: Need refactor

  if (loading) {
    return (
      <div className='client-projects-timeline__matrix-loading'>
        <Skeleton className='client-projects-timeline__matrix-loading-skeleton-title' />
        <Skeleton className='client-projects-timeline__matrix-loading-skeleton-block' />
        <Skeleton className='client-projects-timeline__matrix-loading-skeleton-block' />
      </div>
    );
  }

  return (
    <>
      <div className='client-projects-timeline__matrix'>
        {projectsToRender.map((project) => {
          const projectData = projectsData[project.id];
          if (!projectData) return null;

          // Show loading state for individual projects
          if (projectData.loading) {
            return (
              <div key={project.id} className='client-projects-timeline__project'>
                <div className='client-projects-timeline__project-title'>
                  <DataCell
                    type='project'
                    size='medium'
                    value={project.title}
                    href={`/client-projects/${project.id}`}
                    asLink='next'
                    underlinedLink
                  />
                </div>
                <div className='client-projects-timeline__project-loading'>
                  <div className='client-projects-timeline__project-table-skeleton'>
                    <Skeleton className='client-projects-timeline__project-table-skeleton-header' />
                    <Skeleton className='client-projects-timeline__project-table-skeleton-row' />
                    <Skeleton className='client-projects-timeline__project-table-skeleton-row' />
                  </div>
                </div>
              </div>
            );
          }

          const { milestones, milestone_groups, files, languages } = projectData;

          // Sort milestones by due date
          const sortedMilestones = [...milestones].sort((a, b) => {
            const dateA = a.due_date ? new Date(a.due_date).getTime() : Infinity;
            const dateB = b.due_date ? new Date(b.due_date).getTime() : Infinity;
            return dateA - dateB;
          });
          // Use sortedMilestones if needed in future
          void sortedMilestones;

          // Skip if no files
          if (!files || files.length === 0) {
            return (
              <Card key={project.id} className='client-projects-timeline__project'>
                <CardHeader className='client-projects-timeline__project-title'>
                  <DataCell
                    type='project'
                    size='medium'
                    value={project.title}
                    href={`/client-projects/${project.id}`}
                    asLink='next'
                    underlinedLink
                  />
                </CardHeader>
                <div className='client-projects-timeline__project-subtitle'>
                  No files configured for this project
                </div>
              </Card>
            );
          }

          // Get project status config - prioritize custom status
          const customStatusLabel =
            typeof project.custom_status === 'object'
              ? (project.custom_status?.label ?? project.custom_status?.name)
              : project.custom_status;

          return (
            <div key={project.id} className='client-projects-timeline__project'>
              <div className='client-projects-timeline__project-header'>
                <DataCell
                  type='project'
                  value={project.title}
                  href={`/client-projects/${project.id}`}
                  asLink='next'
                  size='medium'
                  underlinedLink
                  endSlot={
                    <DataCell
                      type='status'
                      value={customStatusLabel || project.status || ''}
                      entityType='client-project'
                      badgeSize='xsmall'
                    />
                  }
                />
              </div>

              {/* Separate table for each file */}
              {files.map((file, fileIndex) => {
                const fileNameValue = file.file_name || file.name;
                if (!file || !fileNameValue || typeof fileNameValue !== 'string') return null;
                const fileName: string = fileNameValue;

                return (
                  <Box
                    key={file.id}
                    className='client-projects-timeline__file'
                    style={{ marginBottom: fileIndex === files.length - 1 ? 0 : '24px' }}
                  >
                    {/* File header */}
                    <Flex gap='4' mb='2' className='client-projects-timeline__file-header'>
                      {file.source_language && (
                        <>
                          <LanguageChip localeCode={file.source_language} size='xsmall' />
                          <Divider size='small' orientation='vertical' />
                        </>
                      )}
                      <DataCell
                        iconSize='small'
                        type='fileName'
                        filename={fileName}
                        showIcon={true}
                        size='2xsmall'
                      />
                    </Flex>

                    {/* Table for this file */}
                    <div className='client-projects-timeline__file-table'>
                      <Table.Root
                        columns={
                          milestone_groups.length > 0
                            ? `120px 120px 150px 200px repeat(${milestone_groups.length}, 200px)`
                            : '120px 120px 150px 200px minmax(300px, 1fr)'
                        }
                        size='small'
                        variant='ghost'
                        className='client-projects-timeline__combined-table'
                        scrollType='auto'
                      >
                        <Table.Header sticky={false}>
                          <Table.Row className='client-projects-timeline__table-row client-projects-timeline__table-row--header'>
                            <Table.HeaderCell className='client-projects-timeline__table-header-cell client-projects-timeline__table-header-cell--left'>
                              Country
                            </Table.HeaderCell>
                            <Table.HeaderCell className='client-projects-timeline__table-header-cell client-projects-timeline__table-header-cell--left'>
                              Language
                            </Table.HeaderCell>
                            <Table.HeaderCell className='client-projects-timeline__table-header-cell client-projects-timeline__table-header-cell--left'>
                              Methodology
                            </Table.HeaderCell>
                            <Table.HeaderCell className='client-projects-timeline__table-header-cell client-projects-timeline__table-header-cell--center'>
                              Priority
                            </Table.HeaderCell>
                            {milestone_groups.length > 0 ? (
                              milestone_groups.map((group, index) => (
                                <Table.HeaderCell
                                  key={group.id || `empty-${index}`}
                                  className='client-projects-timeline__table-header-cell client-projects-timeline__table-header-cell--center client-projects-timeline__table-header-cell--ellipsis'
                                >
                                  {group.name || ''}
                                </Table.HeaderCell>
                              ))
                            ) : (
                              <Table.HeaderCell className='client-projects-timeline__table-header-cell client-projects-timeline__table-header-cell--center'>
                                Milestones
                              </Table.HeaderCell>
                            )}
                          </Table.Row>
                        </Table.Header>

                        <Table.Body>
                          {(file.target_languages || languages).map((targetLocale: string) => {
                            // Extract country code from locale (e.g., "US" from "en-us")
                            const localeParts = targetLocale.toLowerCase().split('-');
                            const countryCode = localeParts.length > 1 ? localeParts[1] : '';

                            const countryName = getCountryName(countryCode);
                            const countryFlag = getCountryFlag(countryCode);

                            return (
                              <Table.Row
                                key={targetLocale}
                                className='client-projects-timeline__table-row client-projects-timeline__table-row--body'
                              >
                                <Table.Cell className='client-projects-timeline__table-cell client-projects-timeline__table-cell--center'>
                                  <Tooltip content={countryName}>
                                    <span className='client-projects-timeline__country-flag'>
                                      {countryFlag}
                                    </span>
                                  </Tooltip>
                                </Table.Cell>
                                <Table.Cell className='client-projects-timeline__table-cell'>
                                  <LanguageChip localeCode={targetLocale} size='xsmall' />
                                </Table.Cell>
                                <Table.Cell className='client-projects-timeline__table-cell'>
                                  {file.methodology ? (
                                    <MethodologyBadge
                                      methodology={file.methodology}
                                      size='xsmall'
                                    />
                                  ) : (
                                    <span className='client-projects-timeline__muted'>-</span>
                                  )}
                                </Table.Cell>
                                <Table.Cell className='client-projects-timeline__table-cell client-projects-timeline__table-cell--center'>
                                  <DataCell
                                    type='priority'
                                    value={project.priority || 'normal'}
                                    size='xsmall'
                                  />
                                </Table.Cell>

                                {milestone_groups.length === 0 ? (
                                  <Table.Cell className='client-projects-timeline__table-cell client-projects-timeline__table-cell--center'>
                                    <span className='client-projects-timeline__muted'>
                                      No milestones have been set up
                                    </span>
                                  </Table.Cell>
                                ) : (
                                  milestone_groups.map((group) => {
                                    // Get all milestones in this group (match by id OR milestone_id)
                                    const groupMilestones = milestones.filter((m) => {
                                      if (!group.milestoneIds) return false;
                                      const idStr =
                                        m.id !== undefined && m.id !== null ? String(m.id) : null;
                                      const timelineIdStr =
                                        m.milestone_id !== undefined && m.milestone_id !== null
                                          ? String(m.milestone_id)
                                          : null;

                                      return group.milestoneIds.some((groupId) => {
                                        const groupIdStr = String(groupId);
                                        return (
                                          (idStr !== null && groupIdStr === idStr) ||
                                          (timelineIdStr !== null && groupIdStr === timelineIdStr)
                                        );
                                      });
                                    });

                                    // Filter milestones that match this file and locale
                                    const matchingMilestones = groupMilestones.filter((m) => {
                                      const milestoneFiles = m.files || m.parameters?.files || [];
                                      const milestoneLanguages =
                                        m.languages || m.parameters?.languages || [];

                                      const fileIdStr = String(file.id);
                                      const fileUuidStr = file.file_uuid
                                        ? String(file.file_uuid)
                                        : null;

                                      const hasFile = milestoneFiles.some(
                                        (fId: number | string) => {
                                          const fIdStr = String(fId);
                                          return (
                                            fIdStr === fileIdStr ||
                                            (fileUuidStr !== null && fIdStr === fileUuidStr)
                                          );
                                        },
                                      );

                                      const normalizeLocale = (locale: string) =>
                                        locale.toLowerCase().trim();
                                      const normalizedTargetLocale = normalizeLocale(targetLocale);
                                      const hasLocale = milestoneLanguages.some((lang: string) => {
                                        const normalizedLang = normalizeLocale(lang);
                                        return normalizedLang === normalizedTargetLocale;
                                      });

                                      return hasFile && hasLocale;
                                    });

                                    return (
                                      <Table.Cell
                                        key={group.id}
                                        className='client-projects-timeline__table-cell client-projects-timeline__table-cell--center '
                                      >
                                        <DataCell
                                          type='milestoneTimeline'
                                          value={{
                                            milestones: matchingMilestones,
                                            projectId: project.id,
                                            groupId: group.id,
                                          }}
                                          size='3xsmall'
                                          noWrapper
                                        />
                                      </Table.Cell>
                                    );
                                  })
                                )}
                              </Table.Row>
                            );
                          })}
                        </Table.Body>
                      </Table.Root>
                    </div>
                  </Box>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
};

export default ClientProjectsMilestoneMatrix;
