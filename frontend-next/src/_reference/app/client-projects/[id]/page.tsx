'use client';

import {
  IconAlertHexagon,
  IconArrowLeft,
  IconCalendar,
  IconClick,
  IconFileText,
} from '@tabler/icons-react';
import { motion } from 'framer-motion';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ClientProjectHeader } from './_components/ClientProjectHeader';
import { ClientProjectMilestonesView } from './_components/ClientProjectMilestonesView';
import { ChatCard } from '@/app/review-bids/_components/ChatCard';
import { FilesToTranslateCard } from '@/app/review-bids/_components/FilesToTranslateCard';
import { ProjectOverviewCard } from '@/app/review-bids/_components/ProjectOverviewCard';
import { TimelineCard } from '@/app/review-bids/_components/TimelineCard';
import type { IProjectRequest, ITicketComment } from '@/app/review-bids/_types';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyContent,
  Grid,
  Loader,
  ScrollArea,
  Tabs,
} from '@/components/ui';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { ROUTES } from '@/constants/routes';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { useScrollArea } from '@/hooks';
import { api } from '@/lib/api';
import {
  getClientProjectAssignmentsFn,
  type IProjectAssignmentsResponse,
} from '@/services/queriesFn/assignmentsFn';
import { getClientProjectByIdFn } from '@/services/queriesFn/projectsFn';
import { type Project } from '@/types/AppData';
import { useApiQuery } from '@/utils/reactQueryUtils';

interface Milestone {
  id: number;
  task_id?: number;
  subject?: string;
  name: string;
  target_date?: string;
  due_date: string;
  status: string;
  custom_status_id?: number | string;
  custom_status_label?: string;
  updated_at?: string;
  parameters?: {
    languages?: string[];
    files?: number[];
    linked_assignments?: number[];
  };
}

interface MilestonesResponse {
  milestones: Milestone[];
}

// interface FileToTranslate {
//   id: number;
//   file_uuid?: string;
//   file_name: string;
//   name?: string;
//   filename?: string;
//   file_size: number;
//   file_type: string;
//   word_count?: number;
//   source_language: string;
//   target_languages?: string[];
//   methodology?: string;
//   is_placeholder?: boolean;
// }

interface TransformedFile {
  file_uuid?: string;
  filename: string;
  extension?: string;
  word_count: number;
  translation_methodology:
    | string
    | {
        code: string;
        name: string;
        customComponents?: {
          forward: number;
          backwards: number;
          review: boolean;
          reconciliation: boolean;
          resolution: boolean;
          certificate: boolean;
          customSteps: string;
        };
      };
  source_language: string;
  content_type: string;
  is_placeholder?: boolean;
  name: string;
}

interface ErrorResponse {
  detail?: string;
}

type TransformedProjectRequest = Omit<IProjectRequest, 'parameters' | 'id'> & {
  id: number;
  subject: string; // Required by IProjectRequest
  description: string; // Required by IProjectRequest
  priority: string; // Required by IProjectRequest
  organization_id: number; // Required by IProjectRequest
  requester_id: number; // Required by IProjectRequest
  assignee_id: number; // Required by IProjectRequest
  title: string;
  target_languages: string[];
  target_date: string;
  custom_status?: string;
  custom_status_id?: number;
  parameters: {
    files_to_translate?: TransformedFile[];
    files?: TransformedFile[];
    placeholders?: unknown[];
    target_languages?: string[];
    timeline?: {
      project_due_date: string;
      milestones: Array<{
        name: string;
        due_date: string;
        files: number[];
        languages: string[];
      }>;
    };
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

export default function ClientProjectDetailPage() {
  useRouteGuard(ROUTES.CLIENT_PROJECTS);
  // Disable ScrollArea in AppLayout for this page
  useScrollArea({ enabled: false });

  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const projectId = params.id as string;

  const [activeTab, setActiveTabState] = useState<'overview' | 'milestones'>('overview');
  const [centerTab, setCenterTab] = useState<'files' | 'timeline'>('files');
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [rightTab] = useState<'communications'>('communications');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<number | null>(null);

  const {
    data: project,
    isLoading: loading,
    error: queryError,
  } = useApiQuery<Project>(['client-project', projectId], () => getClientProjectByIdFn(projectId), {
    enabled: !!projectId,
    staleTime: 1000 * 60 * 5,
  });

  // Set dynamic page title
  usePageTitle({
    dynamicTitle: project?.name || project?.title || null,
    title: 'Projects',
  });

  console.log('Loaded project data:', project);

  const {
    data: assignmentsData,
    isLoading: assignmentsLoading,
    refetch: refetchAssignments,
  } = useApiQuery<IProjectAssignmentsResponse>(
    ['client-project-assignments', projectId, activeTab],
    () => getClientProjectAssignmentsFn(projectId, activeTab === 'overview'),
    {
      enabled: !!projectId && activeTab === 'overview',
      staleTime: 1000 * 60 * 5,
    },
  );

  const communications = assignmentsData?.communications || null;
  const communicationsLoading = assignmentsLoading;

  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : 'Failed to load project details'
    : null;

  // Handle URL parameters for tab and milestone
  useEffect(() => {
    const tab = searchParams.get('tab');
    const milestoneId = searchParams.get('milestone');

    // Sync tab from URL: URL → localStorage → default
    if (tab === 'milestones' || tab === 'overview') {
      setActiveTabState(tab);
      // Save to localStorage for consistency
      try {
        localStorage.setItem('client-projects-tab', tab);
      } catch {
        // Ignore localStorage errors
      }
    } else {
      // Check localStorage if no URL param
      try {
        const storedTab = localStorage.getItem('client-projects-tab');
        if (storedTab === 'milestones' || storedTab === 'overview') {
          setActiveTabState(storedTab);
        }
      } catch {
        // Ignore localStorage errors
      }
    }

    if (milestoneId) {
      const parsedId = parseInt(milestoneId, 10);
      if (!isNaN(parsedId)) {
        setSelectedMilestoneId(parsedId);
      }
    }
  }, [searchParams]);

  // Handler for tab change that updates URL
  const handleTabChange = (tab: 'overview' | 'milestones') => {
    setActiveTabState(tab);

    // Save to localStorage
    try {
      localStorage.setItem('client-projects-tab', tab);
    } catch {
      // Ignore localStorage errors
    }

    // Update URL
    const urlParams = new URLSearchParams(searchParams.toString());
    urlParams.set('tab', tab);
    const queryString = urlParams.toString();
    const newUrl = queryString ? `${pathname}?${queryString}` : pathname;
    router.replace(newUrl, { scroll: false });
  };

  // Load milestones (always needed)
  useEffect(() => {
    const loadMilestones = async () => {
      if (!projectId) return;

      const isDevelopment = process.env.NODE_ENV === 'development';

      try {
        // Try client-projects endpoint first
        const clientEndpoint = buildApiUrl(API_ENDPOINTS.CLIENT_PROJECT_MILESTONES, { projectId });
        const milestonesResponse = await api.get<MilestonesResponse>(clientEndpoint);

        if (milestonesResponse.success && milestonesResponse.data) {
          setMilestones(milestonesResponse.data.milestones || []);
          return;
        }

        // If 404/405, try fallback
        if (milestonesResponse.status === 404 || milestonesResponse.status === 405) {
          if (isDevelopment) {
            console.warn(
              `[Client Project] Client-projects milestones endpoint not available (${milestonesResponse.status}), falling back to /projects/:id/milestones`,
            );
          }
          // Fallback to regular projects endpoint
          const fallbackResponse = await api.get<MilestonesResponse>(
            buildApiUrl(`/hermes-api/v1/projects/${projectId}/milestones`),
          );
          if (fallbackResponse.success && fallbackResponse.data) {
            setMilestones(fallbackResponse.data.milestones || []);
          }
        }
      } catch (err) {
        // If error is 404/405, try fallback
        const error = err as Error & { status?: number };
        if (
          error.status === 404 ||
          error.status === 405 ||
          error.message?.includes('404') ||
          error.message?.includes('405')
        ) {
          if (isDevelopment) {
            console.warn(
              '[Client Project] Client-projects milestones endpoint not available, falling back to /projects/:id/milestones',
            );
          }
          try {
            const fallbackResponse = await api.get<MilestonesResponse>(
              buildApiUrl(`/hermes-api/v1/projects/${projectId}/milestones`),
            );
            if (fallbackResponse.success && fallbackResponse.data) {
              setMilestones(fallbackResponse.data.milestones || []);
            }
          } catch (fallbackErr) {
            console.error('Error loading milestones (fallback):', fallbackErr);
          }
        } else {
          console.error('Error loading milestones:', err);
        }
      }
    };

    loadMilestones();
  }, [projectId]);

  // Get milestone communications for the selected milestone
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [milestoneCommunications, setMilestoneCommunications] = useState<ITicketComment[]>([]);
  const [milestoneCommunicationsLoading, setMilestoneCommunicationsLoading] = useState(false);

  // Load milestone communications when milestone is selected
  useEffect(() => {
    const loadMilestoneCommunications = async () => {
      if (!selectedMilestone || activeTab !== 'milestones') return;

      setMilestoneCommunicationsLoading(true);
      try {
        const milestoneTicketId = selectedMilestone.task_id || selectedMilestone.id;
        const response = await api.get(
          buildApiUrl(`/hermes-api/v1/milestones/${milestoneTicketId}/comments`),
        );
        const responseData = response.data;
        const commentsUnknown =
          ((responseData && typeof responseData === 'object' && 'comments' in responseData
            ? responseData.comments &&
              typeof responseData.comments === 'object' &&
              'comments' in responseData.comments
              ? (responseData.comments as { comments?: unknown[] }).comments
              : Array.isArray(responseData.comments)
                ? responseData.comments
                : undefined
            : undefined) as unknown[]) || [];

        const isRecord = (v: unknown): v is Record<string, unknown> =>
          v !== null && typeof v === 'object' && !Array.isArray(v);

        const commentsTyped: ITicketComment[] = commentsUnknown
          .filter(isRecord)
          .map((c) => c as unknown as ITicketComment);

        setMilestoneCommunications(commentsTyped);
      } catch (err) {
        console.error('Failed to load milestone communications:', err);
        setMilestoneCommunications([]);
      } finally {
        setMilestoneCommunicationsLoading(false);
      }
    };

    loadMilestoneCommunications();
  }, [selectedMilestone, activeTab]);

  // Handle sending messages
  const handleSendMessage = async (message: string, attachments?: File[]) => {
    const isDevelopment = process.env.NODE_ENV === 'development';

    try {
      // Validate that we have a message (required)
      const hasMessage = message && message.trim().length > 0;

      if (!hasMessage) {
        console.error('Cannot post empty comment - message is required');
        return;
      }

      const formData = new FormData();
      formData.append('comment', message);
      formData.append('public', 'true');

      // Add attachments if any
      if (attachments && attachments.length > 0) {
        attachments.forEach((file) => {
          formData.append('files', file);
        });
      }

      // Try client-projects endpoint first
      let response = await fetch(
        buildApiUrl(API_ENDPOINTS.CLIENT_PROJECT_COMMENTS, { projectId }),
        {
          method: 'POST',
          body: formData,
          credentials: 'include',
        },
      );

      // If 404/405, try fallback
      if (response.status === 404 || response.status === 405) {
        if (isDevelopment) {
          console.warn(
            `[Client Project] Client-projects comments endpoint not available (${response.status}), falling back to /projects/:id/comments`,
          );
        }
        // Fallback to regular projects endpoint
        response = await fetch(buildApiUrl(API_ENDPOINTS.PROJECT_COMMENTS, { projectId }), {
          method: 'POST',
          body: formData,
          credentials: 'include',
        });
      }

      if (response.ok) {
        // Reload assignments and communications using refetch
        await refetchAssignments();
      } else {
        const errorData = (await response.json().catch(() => ({}))) as ErrorResponse;
        console.error('Failed to post comment:', errorData.detail || response.statusText);
      }
    } catch (error) {
      // If error is 404/405, try fallback
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (errorMessage.includes('404') || errorMessage.includes('405')) {
        if (isDevelopment) {
          console.warn(
            '[Client Project] Client-projects comments endpoint not available, falling back to /projects/:id/comments',
          );
        }
        try {
          const formData = new FormData();
          formData.append('comment', message);
          formData.append('public', 'true');
          if (attachments && attachments.length > 0) {
            attachments.forEach((file) => {
              formData.append('files', file);
            });
          }
          const fallbackResponse = await fetch(
            buildApiUrl(API_ENDPOINTS.PROJECT_COMMENTS, { projectId }),
            {
              method: 'POST',
              body: formData,
              credentials: 'include',
            },
          );
          if (fallbackResponse.ok) {
            await refetchAssignments();
          }
        } catch (fallbackErr) {
          console.error('Error submitting comment (fallback):', fallbackErr);
        }
      } else {
        console.error('Error submitting comment:', errorMessage);
      }
    }
  };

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
      <Card size='small' isPanel disablePadding style={{ flex: '1' }}>
        <EmptyContent
          icon={<IconAlertHexagon />}
          withIconBox
          size='medium'
          state='error'
          title='Project not found'
          description={error || 'Project not found'}
          actions={
            <Button startIcon={<IconArrowLeft />} variant='outlined' onClick={() => router.back()}>
              Go Back
            </Button>
          }
        />
      </Card>
    );
  }

  // Transform project data to match review-bids format
  const projectFiles = project.parameters?.files_to_translate || [];
  const files: TransformedFile[] = projectFiles
    .filter((file): file is NonNullable<typeof file> => {
      if (!file) return false;
      const hasName = !!(file.file_name || (file as { name?: string }).name);
      if (!hasName) {
        console.warn('Filtering out file without name:', file);
      }
      return hasName;
    })
    .map((file): TransformedFile => {
      const fileName = file.file_name || (file as { name?: string }).name || '';
      // Extract extension from filename
      const extension = fileName.includes('.') ? fileName.split('.').pop() : undefined;

      // Map methodology to translation_methodology
      const translationMethodology =
        file.methodology ||
        (file as { translation_methodology?: string }).translation_methodology ||
        'Unknown';

      // Use content_type if available, otherwise default to 'Other'
      // Note: file_type is MIME type (e.g., "application/pdf"), not content_type (e.g., "protocol")
      const contentType =
        (file as { content_type?: string }).content_type ||
        (file as { contentType?: string }).contentType ||
        'Other';

      return {
        file_uuid: file.file_uuid,
        filename: fileName,
        extension,
        word_count: file.word_count || 0,
        translation_methodology: translationMethodology,
        source_language: file.source_language,
        content_type: contentType,
        is_placeholder: false,
        name: fileName,
      };
    });

  const transformedProject: TransformedProjectRequest = {
    ...project,
    id: Number(project.id),
    // Required fields for IProjectRequest
    subject: project.name || project.title || 'Untitled Project',
    description: project.description || '',
    priority: project.priority || 'normal',
    organization_id: project.organizationId ? Number(project.organizationId) : 0,
    requester_id: 0, // Default value if not available
    assignee_id: 0, // Default value if not available
    // Additional fields
    title: project.name || project.title || '',
    target_languages: project.translate || [],
    created_at: project.createdAt,
    updated_at: project.updatedAt,
    target_date: project.targetDate || '',
    custom_status: project.customStatus?.label || project.statusLabel || project.status,
    custom_status_id: project.customStatus?.id,
    parameters: {
      ...project.parameters,
      files_to_translate: files,
      files: files,
      placeholders: [],
      target_languages: project.translate || [],
      timeline: {
        project_due_date: project.targetDate || '',
        milestones: milestones.map((m: Milestone) => ({
          name: m.name || m.subject || '',
          due_date: m.due_date,
          files: m.parameters?.files || [],
          languages: m.parameters?.languages || [],
        })),
      },
    },
  };

  console.log('Transformed project for FilesToTranslateCard:', {
    filesCount: files.length,
    files: files,
    allFilesHaveFilename: files.every((f: TransformedFile) => !!f.filename),
  });

  // Handle sending milestone messages
  const handleMilestoneSendMessage = async (message: string, attachments?: File[]) => {
    if (!selectedMilestone?.id) return;

    try {
      const formData = new FormData();
      formData.append('body', message);
      formData.append('public', 'true');

      if (attachments && attachments.length > 0) {
        attachments.forEach((file) => {
          formData.append('files', file);
        });
      }

      const milestoneTicketId = selectedMilestone.task_id || selectedMilestone.id;
      const response = await fetch(
        buildApiUrl(`/hermes-api/v1/milestones/${milestoneTicketId}/comments`),
        {
          method: 'POST',
          body: formData,
          credentials: 'include',
        },
      );

      if (response.ok) {
        // Reload milestone communications
        const commentsResponse = await api.get(
          buildApiUrl(`/hermes-api/v1/milestones/${milestoneTicketId}/comments`),
        );
        const responseData = commentsResponse.data;
        const commentsUnknown =
          ((responseData && typeof responseData === 'object' && 'comments' in responseData
            ? responseData.comments &&
              typeof responseData.comments === 'object' &&
              'comments' in responseData.comments
              ? (responseData.comments as { comments?: unknown[] }).comments
              : Array.isArray(responseData.comments)
                ? responseData.comments
                : undefined
            : undefined) as unknown[]) || [];

        const isRecord = (v: unknown): v is Record<string, unknown> =>
          v !== null && typeof v === 'object' && !Array.isArray(v);

        setMilestoneCommunications(
          commentsUnknown.filter(isRecord).map((c) => c as unknown as ITicketComment),
        );
      }
    } catch (error) {
      console.error('Error posting milestone comment:', error);
    }
  };

  return (
    <Card size='small' isPanel disablePadding style={{ flex: '1' }}>
      <ClientProjectHeader
        projectRequest={transformedProject}
        onBack={() => {
          router.push('/client-projects');
        }}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />
      <>
        {activeTab === 'overview' ? (
          <Grid
            style={
              {
                flex: '1',
                display: 'grid',
                padding: '0 !important',
                gridTemplateColumns: '350px 1fr 350px',
                overflow: 'hidden',
                // maxHeight: 'calc(100vh - 166px)',
                '--card-header-height': 'var(--space-9)',
              } as React.CSSProperties
            }
          >
            {/* Column 1: Project Overview */}
            <ProjectOverviewCard
              projectRequest={transformedProject}
              mode='read-only'
              showLastUpdated={true}
              showDueDate={true}
              showTotalPrice={false}
              showStatusSelector={false}
              showActions={false}
            />

            {/* Column 2: Tabbed Content */}
            <Tabs.Root
              style={{ display: 'contents' }}
              value={centerTab}
              onValueChange={(value) => setCenterTab(value as 'files' | 'timeline')}
            >
              <Card isPanel disablePadding size='small'>
                {/* Tab Navigation */}
                <CardHeader
                  divider
                  fixedHeight
                  style={{ flex: 1 }}
                  contentProps={{ style: { alignSelf: 'flex-end' } }}
                >
                  <Tabs.List color='gray' className='tabs__list_header'>
                    <Tabs.Trigger value='files' icon={<IconFileText />}>
                      Files
                    </Tabs.Trigger>
                    <Tabs.Trigger value='timeline' icon={<IconCalendar />}>
                      Timeline
                    </Tabs.Trigger>
                  </Tabs.List>
                </CardHeader>

                {/* Tab Content */}
                <ScrollArea>
                  <CardContent style={{ padding: 'var(--card-padding)' }}>
                    <Tabs.Content value='files'>
                      {transformedProject.parameters?.files_to_translate?.length ? (
                        <FilesToTranslateCard projectRequest={transformedProject} />
                      ) : (
                        <EmptyContent
                          title='No files to translate'
                          description='There are no files available for translation in this project.'
                          state='info'
                          size='small'
                        />
                      )}
                    </Tabs.Content>

                    <Tabs.Content value='timeline'>
                      <TimelineCard projectRequest={transformedProject} />
                    </Tabs.Content>
                  </CardContent>
                </ScrollArea>
              </Card>
            </Tabs.Root>

            {/* Column 3: Communications */}
            <ChatCard
              bidId={projectId}
              comments={communications?.groups?.find((g) => g.type === 'project')?.comments || []}
              commentsLoading={communicationsLoading}
              onSendMessage={handleSendMessage}
              isLocked={false}
            />
          </Grid>
        ) : (
          <Grid
            style={
              {
                flex: '1',
                display: 'grid',
                padding: '0 !important',
                // Chat column: grow up to 500px, but stay at least ~50% of the layout width.
                gridTemplateColumns: '1fr 500px',
                overflow: 'hidden',
                // maxHeight: 'calc(100vh - 166px)',
                '--card-header-height': 'var(--space-9)',
              } as React.CSSProperties
            }
          >
            {/* Column 1: Milestones */}
            <ClientProjectMilestonesView
              projectId={projectId}
              project={project}
              rightTab={rightTab}
              initialSelectedMilestoneId={selectedMilestoneId}
              onMilestoneSelect={setSelectedMilestone}
            />

            {/* Column 2: Milestone Communications */}
            {selectedMilestone ? (
              <ChatCard
                bidId={(selectedMilestone?.id ?? selectedMilestone?.task_id)?.toString() || ''}
                comments={milestoneCommunications}
                commentsLoading={milestoneCommunicationsLoading}
                onSendMessage={handleMilestoneSendMessage}
                isLocked={false}
              />
            ) : (
              <Card
                isPanel
                size='none'
                divider='left'
                disableNegativeMargins
                style={{
                  overflow: 'hidden',
                  flex: '1',
                }}
              >
                <CardHeader
                  size='small'
                  divider
                  fixedHeight
                  style={{ alignItems: 'center' }}
                  cardTitle='Communication'
                />
                <CardContent
                  disablePadding
                  style={{
                    overflow: 'hidden',
                    flex: 1,
                    paddingTop: '0 !important',
                  }}
                >
                  <EmptyContent
                    size='small'
                    withIconBox
                    icon={<IconClick />}
                    tagline='Select a milestone'
                    description='Select a milestone
                     to view communications'
                  />
                </CardContent>
              </Card>
            )}
          </Grid>
        )}
      </>
    </Card>
  );
}
