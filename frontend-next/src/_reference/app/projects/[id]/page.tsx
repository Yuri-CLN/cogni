'use client';

import { IconAlertTriangle } from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ApiErrorResponse,
  AssignmentWithExtendedStatus,
  BulkAssignmentCreateResponse,
} from './_types';
import {
  ProjectMilestones,
  ProjectOverview,
  ProjectTabs,
  ProjectTeam,
  ProjectTimeline,
  ProjectWorkflow,
} from './components';
import {
  getAvailableProjectTabs,
  getInitialProjectTab,
  type ProjectTabKey,
} from './components/ProjectsTab';
import {
  AssignmentDetailsModal,
  type BatchEditAssignmentData,
  BatchEditAssignments,
  CreateAssignmentModal,
} from '@/components/Features';
import {
  Button,
  Card,
  CardHeader,
  Container,
  EmptyContent,
  Flex,
  Loader,
  ProjectCommunications,
  Tabs,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAppData } from '@/context/AppDataContext';
import { useScrollArea } from '@/hooks';
import { toast } from '@/hooks/use-toast';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { useAccentColor } from '@/hooks/useAccentColor';
import {
  addAssignmentToCache,
  clearProjectAssignmentsCache,
  fetchProjectAssignments,
} from '@/services/assignments.service';
import { useAppSelector } from '@/store/hooks';
import { selectAccess } from '@/store/selectors/userSelectors';
import type {
  Assignment,
  AssignmentListResponse,
  CustomStatusNode,
  GroupedCommunications,
  Project,
} from '@/types/AppData';
import {
  getStatusChartStyles,
  getStatusConfig,
  getStatusIconColorVar,
  getStatusIconNode,
  getStatusOrder,
  normalizeStatus,
} from '@/components/ui/StatusChip/config';

const computeStatusBreakdown = (assignments: Assignment[], accentColor: string) => {
  if (!assignments.length) return [];

  const statusCounts: Record<string, number> = {};
  const statusDisplay: Record<string, string> = {};

  assignments.forEach((assignment) => {
    // Use custom_status (the label from backend) or custom_status_label (fallback)
    // Backend may return custom_status as object {id, label} or string
    const assignmentWithStatus = assignment as unknown as AssignmentWithExtendedStatus;
    const customStatus = assignmentWithStatus.custom_status;
    let statusValue:
      | string
      | CustomStatusNode
      | { id?: number; label?: string; name?: string }
      | undefined = customStatus || assignment.custom_status_label || 'No Status';

    // Extract label if statusValue is an object
    if (typeof statusValue === 'object' && statusValue !== null && !Array.isArray(statusValue)) {
      const statusObj = statusValue as
        | CustomStatusNode
        | { id?: number; label?: string; name?: string };
      statusValue =
        statusObj.label || ('name' in statusObj ? statusObj.name : undefined) || 'No Status';
    }

    // Debug: Log the status value and its type
    if (typeof statusValue !== 'string') {
      const customStatusValue:
        | CustomStatusNode
        | { id?: number; label?: string; name?: string }
        | undefined =
        typeof customStatus === 'object' && customStatus !== null && !Array.isArray(customStatus)
          ? customStatus
          : undefined;
      console.warn('⚠️ computeStatusBreakdown: Non-string status value:', {
        assignmentId: assignment.id,
        custom_status: customStatusValue,
        custom_status_label: assignment.custom_status_label,
        statusValue,
        statusValueType: typeof statusValue,
      });
    }

    const statusString = String(statusValue);
    const statusKey = normalizeStatus(statusString) || 'no_status';
    statusDisplay[statusKey] = statusDisplay[statusKey] || statusString || 'No Status';
    statusCounts[statusKey] = (statusCounts[statusKey] || 0) + 1;
  });

  return Object.entries(statusCounts)
    .map(([statusKey, count]) => {
      const displayStatus = statusDisplay[statusKey] || statusKey;
      const config = getStatusConfig(displayStatus, 'assignment');
      const chartStyles = getStatusChartStyles(displayStatus, 'assignment', accentColor);
      const iconNode = getStatusIconNode(displayStatus, 'assignment');
      const iconColor = getStatusIconColorVar(displayStatus, 'assignment', accentColor, 11);
      const percentage = Math.round((count / assignments.length) * 100);

      return {
        status: statusKey,
        displayStatus,
        count,
        percentage,
        config,
        chartStyles,
        iconNode,
        iconColor,
      };
    })
    .sort((a, b) => {
      // Sort by canonical ordering for assignment statuses
      return (
        getStatusOrder(a.displayStatus, 'assignment') -
        getStatusOrder(b.displayStatus, 'assignment')
      );
    });
};

export default function ProjectPage() {
  useRouteGuard(ROUTES.PROJECTS);

  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { getProjectByIdSmart, refreshData } = useAppData();
  const access = useAppSelector(selectAccess);
  const accentColor = useAccentColor();
  const [project, setProject] = useState<Project | null>(null);
  const [communications, setCommunications] = useState<GroupedCommunications | null>(null);
  const [loading, setLoading] = useState(true);
  const [communicationsLoading, setCommunicationsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Disable ScrollArea in AppLayout for this page
  useScrollArea({ enabled: true });

  const [activeTab, setActiveTab] = useState<ProjectTabKey>(() =>
    getInitialProjectTab(searchParams, (access ?? ({} as any)) as any),
  );
  const [workflowView, setWorkflowView] = useState<'table' | 'diagram' | 'cards'>('table');
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showBatchEdit, setShowBatchEdit] = useState(false);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isCreatingAssignment, setIsCreatingAssignment] = useState(false);

  const projectId = params.id as string;

  // Set dynamic page title
  usePageTitle({
    dynamicTitle: project?.name || project?.title || null,
    title: 'Projects',
  });

  // Extract project files from project parameters for reconciliation assignment type
  const projectFiles = useMemo(() => {
    if (!project?.parameters?.files_to_translate) return [];

    return project.parameters.files_to_translate
      .filter((file) => file && file.id) // Filter out files without id
      .map((file) => ({
        id: file.id.toString(),
        attachment_id: file.id,
        file_name: file.file_name,
        name: file.file_name,
        file_size: file.file_size,
        file_type: file.file_type,
        word_count: file.word_count,
        source_language: file.source_language,
        target_languages: file.target_languages,
        methodology: file.methodology,
      }));
  }, [project?.parameters?.files_to_translate]);

  const loadAssignmentsAndCommunications = useCallback(
    async (id: string, skipLoading = false) => {
      console.log(
        'loadAssignmentsAndCommunications called with id:',
        id,
        'skipLoading:',
        skipLoading,
      );
      if (!skipLoading) {
        setLoading(true);
        setCommunicationsLoading(true);
      }
      try {
        const projectData = await getProjectByIdSmart(id);
        setProject(projectData);

        const result: AssignmentListResponse = await fetchProjectAssignments(id, { loadAll: true });
        console.log('🔄 loadAssignmentsAndCommunications: loaded assignments:', {
          projectId: id,
          totalAssignments: result.assignments.length,
          totalCount: result.total_count,
          allLoadedAssignments: result.assignments,
        });
        // Force a new array reference to ensure React detects the change
        setAssignments([...result.assignments]);
        setCommunications(result.communications ?? null);

        await refreshData();
      } catch (err) {
        console.error('Error loading project data:', err);
        setError('Failed to load project data');
      } finally {
        if (!skipLoading) {
          setLoading(false);
          setCommunicationsLoading(false);
        }
      }
    },
    [getProjectByIdSmart, refreshData],
  );

  const availableTabs = useMemo(
    () => getAvailableProjectTabs((access ?? ({} as any)) as any).map((tab) => tab.key),
    [access],
  );

  useEffect(() => {
    if (projectId) {
      loadAssignmentsAndCommunications(projectId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  // Sync activeTab with URL parameter (for external URL changes like back/forward button)
  useEffect(() => {
    if (!availableTabs.length) return;

    const tabFromUrl = searchParams.get('tab') as ProjectTabKey | null;

    const nextTab =
      tabFromUrl && availableTabs.includes(tabFromUrl)
        ? tabFromUrl
        : (availableTabs[0] ?? 'overview');

    setActiveTab((currentTab) => (currentTab !== nextTab ? nextTab : currentTab));

    if (tabFromUrl !== nextTab) {
      const params = new URLSearchParams(searchParams.toString());
      params.set('tab', nextTab);

      router.replace(`${pathname}?${params.toString()}`, {
        scroll: false,
      });
    }
  }, [searchParams, availableTabs, router, pathname]);

  // Function to update URL when tab changes
  const handleTabChange = useCallback(
    (tab: ProjectTabKey) => {
      setActiveTab(tab);
      const params = new URLSearchParams(searchParams.toString());
      params.set('tab', tab);
      const queryString = params.toString();
      const newUrl = queryString ? `?${queryString}` : '';
      router.replace(`${pathname}${newUrl}`, { scroll: false });
    },
    [router, searchParams, pathname],
  );

  const statusBreakdown = useMemo(() => {
    return computeStatusBreakdown(assignments, accentColor);
  }, [assignments, accentColor]);

  const isProjectLocked = useMemo(() => {
    if (!project) return false;
    const statusLabel =
      project.customStatus?.label ||
      (project as unknown as { statusLabel: string })?.statusLabel ||
      '';
    const status = statusLabel.trim().toLowerCase();
    return status === 'awarded' || status === 'cancelled';
  }, [project]);

  const createAssignment = useCallback(
    async (assignmentData: { [key: string]: unknown }) => {
      // Set loading state
      setIsCreatingAssignment(true);

      // Show creating toast
      const creatingToast = toast.info({
        title: 'Creating Assignment',
        description: 'Assignment is being created...',
      });

      console.log('Creating assignment with data:', assignmentData);

      try {
        // Use the bulk assignment endpoint that is working
        // Wrap single assignment in bulk format
        const bulkPayload = {
          assignments: [assignmentData],
        };

        const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
        const response = await fetch(buildApiUrl(API_ENDPOINTS.ASSIGNMENTS, { projectId }), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bulkPayload),
        });

        if (response.ok) {
          const result = (await response.json()) as BulkAssignmentCreateResponse;

          // Debug: Log the full response structure
          const createdAssignments = Array.isArray(result.created_assignments)
            ? result.created_assignments
            : undefined;
          const assignments = Array.isArray(result.assignments) ? result.assignments : undefined;
          const assignment =
            result.assignment && typeof result.assignment === 'object'
              ? result.assignment
              : undefined;

          console.log('🔍 ASSIGNMENT CREATION: Full response structure:', {
            result,
            hasCreatedAssignments: !!createdAssignments,
            hasAssignments: !!assignments,
            hasAssignment: !!assignment,
            createdAssignmentsLength: createdAssignments?.length,
            assignmentsLength: assignments?.length,
          });

          setShowCreateAssignment(false);

          // Handle bulk response format - get the first created assignment
          let newAssignment: Assignment | null = null;
          if (createdAssignments && createdAssignments.length > 0) {
            newAssignment = createdAssignments[0];
          } else if (assignments && assignments.length > 0) {
            newAssignment = assignments[0];
          } else if (assignment) {
            newAssignment = assignment;
          }

          if (newAssignment) {
            try {
              // Log before adding to cache
              console.log('🔄 ASSIGNMENT CREATION: About to add new assignment to cache:', {
                projectId,
                newAssignmentId: newAssignment.id,
                newAssignmentType: newAssignment.assignment_type,
                newAssignmentTitle: newAssignment.title,
                sourceLocale: newAssignment.source_locale,
                targetLocale: newAssignment.target_locale,
                sourceLocaleType: typeof newAssignment.source_locale,
                targetLocaleType: typeof newAssignment.target_locale,
                resourceId: newAssignment.resource,
                resource: newAssignment.resource,
                resourceUser: newAssignment.resource_user,
                fullNewAssignment: newAssignment,
              });

              // Add to cache first
              await addAssignmentToCache(projectId, newAssignment);

              // Force a short delay to ensure cache is written
              await new Promise((resolve) => setTimeout(resolve, 100));

              // Then refresh all data from cache to ensure all components are updated
              await loadAssignmentsAndCommunications(projectId, true);

              // Log updated assignments after cache refresh
              const { readDataFromStorage } = await import('@/services/mock/localStorage');
              const updatedData = readDataFromStorage();
              const updatedCachedAssignments =
                updatedData.assignmentsCache?.assignments?.[projectId]?.response?.assignments || [];
              console.log('✅ ASSIGNMENT CREATION: Updated cached assignments after creation:', {
                projectId,
                totalCachedAssignments: updatedCachedAssignments.length,
                newAssignmentAdded: updatedCachedAssignments.some((a) => a.id === newAssignment.id),
                allCachedAssignments: updatedCachedAssignments,
              });

              // Dismiss creating toast and show success
              toast.dismiss(creatingToast);
              toast.success({
                title: 'Assignment Created',
                description: `Assignment ${newAssignment.id} has been created successfully`,
              });

              // Stop loading state
              setIsCreatingAssignment(false);
            } catch (error) {
              console.error('Error in cache operations:', error);
              // Fallback: refresh the entire cache
              await clearProjectAssignmentsCache(projectId);
              await loadAssignmentsAndCommunications(projectId, true);

              // Show success anyway
              toast.dismiss(creatingToast);
              toast.success({
                title: 'Assignment Created',
                description: 'Assignment has been created successfully',
              });

              // Stop loading state
              setIsCreatingAssignment(false);
            }
          } else {
            // Create a minimal assignment object for cache update
            const minimalAssignmentId =
              typeof result.assignment_id === 'number'
                ? result.assignment_id
                : typeof result.assignment_id === 'string'
                  ? parseInt(result.assignment_id, 10)
                  : 0;
            const assignmentIdString = String(minimalAssignmentId || '');
            const minimalAssignment = {
              id: minimalAssignmentId,
              title:
                typeof assignmentData.title === 'string'
                  ? assignmentData.title
                  : typeof assignmentData.title === 'object' && assignmentData.title !== null
                    ? (assignmentData.title as { name?: string; label?: string; value?: string })
                        .name ||
                      (assignmentData.title as { name?: string; label?: string; value?: string })
                        .label ||
                      (assignmentData.title as { name?: string; label?: string; value?: string })
                        .value ||
                      `Assignment ${assignmentIdString}`
                    : `Assignment ${assignmentIdString}`,
              status: 'open' as const,
              custom_status_id: 23275504343837,
              custom_status_label: 'Open',
              assignment_type:
                typeof assignmentData.assignmentType === 'string'
                  ? assignmentData.assignmentType
                  : typeof assignmentData.assignmentType === 'object' &&
                      assignmentData.assignmentType !== null
                    ? (
                        assignmentData.assignmentType as {
                          code?: string;
                          name?: string;
                          value?: string;
                        }
                      ).code ||
                      (
                        assignmentData.assignmentType as {
                          code?: string;
                          name?: string;
                          value?: string;
                        }
                      ).name ||
                      (
                        assignmentData.assignmentType as {
                          code?: string;
                          name?: string;
                          value?: string;
                        }
                      ).value ||
                      ''
                    : '',
              target_locale:
                typeof assignmentData.targetLocale === 'string' ? assignmentData.targetLocale : '',
              source_locale:
                typeof assignmentData.sourceLocale === 'string' ? assignmentData.sourceLocale : '',
              target_date:
                typeof assignmentData.targetDate === 'string'
                  ? assignmentData.targetDate
                  : assignmentData.targetDate instanceof Date
                    ? assignmentData.targetDate.toISOString().split('T')[0]
                    : typeof assignmentData.targetDate === 'object' &&
                        assignmentData.targetDate !== null
                      ? 'value' in assignmentData.targetDate &&
                        typeof assignmentData.targetDate.value === 'string'
                        ? assignmentData.targetDate.value
                        : 'date' in assignmentData.targetDate &&
                            typeof assignmentData.targetDate.date === 'string'
                          ? assignmentData.targetDate.date
                          : ''
                      : '',
              resource: assignmentData.assignedResourceId
                ? Number(assignmentData.assignedResourceId)
                : null,
              inbound_resid: assignmentData.inputFileReference
                ? Number(assignmentData.inputFileReference)
                : null,
              parent_project_id: parseInt(projectId),
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            } as Assignment;

            try {
              // Add the minimal assignment to cache
              await addAssignmentToCache(projectId, minimalAssignment);

              // Refresh data to update UI
              await loadAssignmentsAndCommunications(projectId, true);
            } catch (error) {
              console.error('Error updating cache with minimal assignment:', error);
              // Fallback: just refresh data
              await loadAssignmentsAndCommunications(projectId, true);
            }

            toast.dismiss(creatingToast);
            const toastAssignmentId =
              typeof result.assignment_id === 'number'
                ? result.assignment_id
                : typeof result.assignment_id === 'string'
                  ? parseInt(result.assignment_id, 10)
                  : 0;
            toast.success({
              title: 'Assignment Created',
              description: `Assignment ${toastAssignmentId || 'N/A'} has been created successfully`,
            });

            // Stop loading state
            setIsCreatingAssignment(false);
          }
        } else {
          const error = (await response.json()) as ApiErrorResponse;
          toast.dismiss(creatingToast);
          toast.error({
            title: 'Failed to Create Assignment',
            description: error.detail || error.message || 'Failed to create assignment',
          });

          // Stop loading state on error
          setIsCreatingAssignment(false);
          throw new Error(error.detail || error.message || 'Failed to create assignment');
        }
      } catch (err) {
        console.error('Error creating assignment - full error:', err);
        console.error('Error stack:', err instanceof Error ? err.stack : 'No stack trace');

        toast.dismiss(creatingToast);
        toast.error({
          title: 'Error',
          description: 'An error occurred while creating the assignment',
        });

        // Stop loading state on error
        setIsCreatingAssignment(false);
        console.log('Error toast should be showing now');
      }
    },
    [projectId, loadAssignmentsAndCommunications],
  );

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.6 }}
        className='loader-wrapper-empty'
      >
        <EmptyContent
          icon={<Loader size='lg' />}
          title='Loading project...'
          state='info'
          size='small'
          disableAnimation
        />
      </motion.div>
    );
  }

  if (error || !project) {
    return (
      <Container size='expand'>
        <EmptyContent
          title={error || 'Project not found'}
          state='error'
          icon={<IconAlertTriangle />}
          withIconBox
        >
          <Button onClick={() => router.push('/projects')}>Back to Projects</Button>
        </EmptyContent>
      </Container>
    );
  }

  return (
    <Flex
      direction='column'
      style={{ overflowX: 'hidden', width: '100%', maxWidth: '100vw', flex: 1 }}
      className='project-page'
    >
      <Card isPanel size='small' style={{ flex: 1 }}>
        <Tabs.Root
          value={activeTab}
          onValueChange={(value) => handleTabChange(value as ProjectTabKey)}
          className='tabs-wrapper'
        >
          <CardHeader
            divider
            // tagline={<Button startIcon={<IconArrowLeft />} size='small' mt='-2' variant='ghost' mb='2'>
            //   Back
            // </Button>}
            cardTitle={project.name}
            className='header'
            // endSlot={<ProjectTabs />}
            style={{
              // paddingBottom: 0,
              paddingTop: 0,
              marginBottom: 0,
            }}
          />
          <CardHeader
            divider
            className='header'
            fixedHeight
            style={{
              paddingBottom: 0,
              paddingTop: 0,
              '--card-header-height': 'var(--space-8)',
              // marginBottom: 0,
            }}
          >
            {<ProjectTabs />}
          </CardHeader>

          {/* Tab Content */}
          <Tabs.Content value='overview'>
            <ProjectOverview
              project={project}
              assignments={assignments}
              statusBreakdown={statusBreakdown}
              projectId={projectId}
              onHeaderClick={() => handleTabChange('workflow')}
              onAssignmentUpdate={() => {
                // Refresh assignments from cache to get the latest data with enriched user details
                loadAssignmentsAndCommunications(projectId, true);
              }}
              onAssignmentClick={() => handleTabChange('workflow')}
            />
          </Tabs.Content>

          <Tabs.Content value='workflow'>
            <ProjectWorkflow
              assignments={assignments}
              communications={communications}
              workflowView={workflowView}
              onWorkflowViewChange={setWorkflowView}
              onCreateAssignment={() => setShowCreateAssignment(true)}
              onBatchMode={() => setShowBatchEdit(true)}
              onHeaderClick={() => handleTabChange('workflow')}
              projectId={projectId}
              isCreatingAssignment={isCreatingAssignment}
              onAssignmentUpdate={() => {
                // Refresh assignments from cache to get the latest data with enriched user details
                loadAssignmentsAndCommunications(projectId, true);
              }}
            />
          </Tabs.Content>

          <Tabs.Content value='milestones'>
            <ProjectMilestones
              project={project}
              projectId={projectId}
              projectAssignments={assignments}
              onCreateMilestones={() => {}}
              onMilestonesSaved={() => {
                // Refresh project data to show updated milestones
                loadAssignmentsAndCommunications(projectId, true);
              }}
            />
          </Tabs.Content>

          <Tabs.Content value='timelines'>
            <ProjectTimeline
              assignments={assignments}
              communications={communications}
              project={project}
              projectId={projectId}
              onAssignmentUpdate={() => {
                console.log(
                  'ProjectPage: Timeline assignment update received, refreshing from cache',
                );
                // Refresh assignments from cache to get the latest data with enriched user details
                loadAssignmentsAndCommunications(projectId, true);
              }}
            />
          </Tabs.Content>

          <Tabs.Content value='team'>
            <ProjectTeam assignments={assignments} />
          </Tabs.Content>

          <Tabs.Content value='communications'>
            <ProjectCommunications
              communications={communications}
              loading={communicationsLoading}
              projectId={projectId}
              variant='full'
              onCommentAdded={() => {
                void loadAssignmentsAndCommunications(projectId);
              }}
              onHeaderClick={() => handleTabChange('communications')}
              isLocked={isProjectLocked}
            />
          </Tabs.Content>
        </Tabs.Root>

        {/* Create Assignment Modal */}
        {showCreateAssignment && (
          <CreateAssignmentModal
            isOpen={showCreateAssignment}
            onClose={() => setShowCreateAssignment(false)}
            onSubmit={(data: Record<string, unknown>) => {
              void createAssignment(data);
            }}
            projectFiles={projectFiles}
            loadingFiles={loading}
            projectId={projectId}
            project={project || undefined}
            projectAssignments={assignments}
            communications={communications}
          />
        )}

        {/* Assignment Details Modal */}
        {selectedAssignment && (
          <AssignmentDetailsModal
            isOpen={showAssignmentModal}
            onClose={() => {
              setShowAssignmentModal(false);
              setSelectedAssignment(null);
            }}
            assignment={selectedAssignment}
            projectId={projectId}
            onAssignmentUpdate={(updatedAssignment) => {
              console.log(
                '📝 ProjectPage: AssignmentDetailsModal onAssignmentUpdate called with:',
                updatedAssignment,
              );
              console.log(
                '📝 ProjectPage: Current assignments before update:',
                assignments.map((a) => ({
                  id: a.id,
                  custom_status: a.custom_status,
                  resource_user: a.resource_user,
                })),
              );

              // Update the assignments state immediately with the updated assignment
              setAssignments((prevAssignments) => {
                const updatedAssignments = prevAssignments.map((a) => {
                  if (a.id === updatedAssignment.id) {
                    console.log('📝 ProjectPage: Replacing assignment:', {
                      old: {
                        id: a.id,
                        custom_status: a.custom_status,
                        resource_user: a.resource_user,
                      },
                      new: {
                        id: updatedAssignment.id,
                        custom_status: updatedAssignment.custom_status,
                        resource_user: updatedAssignment.resource_user,
                      },
                    });
                    return updatedAssignment;
                  }
                  return a;
                });
                console.log('📝 ProjectPage: Updated assignments state:', {
                  totalAssignments: updatedAssignments.length,
                  updatedAssignmentId: updatedAssignment.id,
                  updatedAssignment: updatedAssignments.find((a) => a.id === updatedAssignment.id),
                });
                return updatedAssignments;
              });
            }}
          />
        )}
      </Card>
      {/* Batch Edit Modal */}
      {showBatchEdit && (
        <BatchEditAssignments
          assignments={assignments}
          onClose={() => setShowBatchEdit(false)}
          onSave={(updatedAssignments: BatchEditAssignmentData[]) => {
            console.log('Batch edit save - reloading assignments:', updatedAssignments);
            // Reload assignments from API to get the latest data (force refresh)
            loadAssignmentsAndCommunications(projectId, false);
          }}
        />
      )}
    </Flex>
  );
}
