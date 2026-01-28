'use client';

import { IconMessageCircle } from '@tabler/icons-react';
import React, { useEffect, useMemo, useState } from 'react';
import { FileReattachPopup } from './FileReattachPopup';
import { Chat } from '@/components/Shared';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { EmptyContent } from '@/components/ui/EmptyContent';
import { Spinner } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import type {
  Assignment,
  Comment,
  CommentAttachment,
  GroupedCommunications,
} from '@/types/AppData';

interface ProjectCommunicationsProps {
  communications: GroupedCommunications | null;
  loading: boolean;
  projectId: string;
  variant?: 'compact' | 'full';
  isLocked?: boolean;
  onCommentAdded?: () => void;
  onHeaderClick?: () => void;
}

const ProjectCommunications: React.FC<ProjectCommunicationsProps> = ({
  communications,
  loading,
  projectId,
  variant = 'compact',
  isLocked = false,
  onCommentAdded: _onCommentAdded, // eslint-disable-line @typescript-eslint/no-unused-vars
  onHeaderClick,
}) => {
  const isCompact = variant === 'compact';
  const { data } = useAppData();

  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [reattachLoading, setReattachLoading] = useState(false);
  const [showFileReattachPopup, setShowFileReattachPopup] = useState(false);
  const [projectComments, setProjectComments] = useState<Comment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);

  // Silent auto-refresh project comments every 3 seconds
  useEffect(() => {
    if (!projectId) return;

    const fetchLatestComments = async () => {
      try {
        const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
        const url = buildApiUrl(API_ENDPOINTS.PROJECT_COMMENTS, { projectId });

        const response = await fetch(url);
        if (!response.ok) {
          console.error('Failed to refresh project comments:', response.status);
          return;
        }

        const result = (await response.json()) as { comments?: Comment[] };
        const newComments: Comment[] = result.comments || [];

        // Always update the state and cache
        setProjectComments(newComments);

        // Update cache silently
        const { readDataFromStorage, writeDataToStorage } = await import(
          '@/services/mock/localStorage'
        );
        const currentData = readDataFromStorage();

        const cachedCommunications =
          currentData.assignmentsCache?.assignments?.[projectId]?.response?.communications;
        if (cachedCommunications) {
          const projectGroupIndex = cachedCommunications.groups.findIndex(
            (g) => g.type === 'project',
          );

          if (projectGroupIndex !== -1) {
            cachedCommunications.groups[projectGroupIndex].comments = newComments;
          } else {
            cachedCommunications.groups.push({
              id: parseInt(projectId),
              type: 'project',
              comments: newComments,
            });
          }

          cachedCommunications.count = cachedCommunications.groups.reduce(
            (sum, g) => sum + (g.comments?.length || 0),
            0,
          );
          writeDataToStorage(currentData);
          console.log('💾 Updated project comments cache');
        }
      } catch (error) {
        console.error('Error refreshing project comments:', error);
      }
    };

    // Load initial comments from cache
    const loadInitialComments = async () => {
      setCommentsLoading(true);
      const communications_data =
        data.assignmentsCache?.assignments?.[projectId]?.response?.communications;
      if (communications_data?.groups) {
        const projectGroup = communications_data.groups.find((g) => g.type === 'project');
        const initialComments: Comment[] = projectGroup?.comments || [];
        setProjectComments(initialComments);
        setCommentsLoading(false);
        console.log('📖 Loaded initial project comments:', initialComments.length);
      } else {
        // If no cache, fetch immediately
        await fetchLatestComments();
        setCommentsLoading(false);
      }
    };

    void loadInitialComments();

    // Set up polling
    const intervalId = setInterval(() => {
      void fetchLatestComments();
    }, 3000);

    return () => {
      clearInterval(intervalId);
    };
  }, [projectId, data.assignmentsCache]);

  // Group files by assignment and project for popup display
  const filesByAssignment = useMemo(() => {
    const grouped: Record<
      string,
      {
        assignment: Assignment;
        assignmentTitle: string;
        attachments: Array<CommentAttachment & { created_at?: string }>;
      }
    > = {};

    if (!communications?.groups) {
      return grouped;
    }

    communications.groups.forEach((group) => {
      if (group.type === 'project' && group.comments) {
        // Collect project-level attachments
        const attachments: Array<CommentAttachment & { created_at?: string }> = [];
        group.comments.forEach((comment) => {
          if (comment.attachments) {
            comment.attachments.forEach((att) => {
              attachments.push({
                ...att,
                created_at: comment.created_at,
              });
            });
          }
        });

        if (attachments.length > 0) {
          // Create a pseudo-assignment for project-level files
          grouped['project'] = {
            assignment: { id: parseInt(projectId), title: 'Project Files' } as Assignment,
            assignmentTitle: `Project Files (${attachments.length})`,
            attachments,
          };
        }
      } else if (group.type === 'assignment' && group.comments) {
        const assignment = data.assignmentsCache?.assignments?.[
          projectId
        ]?.response?.assignments?.find((a: Assignment) => a.id === group.id);

        if (!assignment) {
          return;
        }

        // Collect attachments first to count them
        const attachments: Array<CommentAttachment & { created_at?: string }> = [];
        group.comments.forEach((comment) => {
          if (comment.attachments) {
            comment.attachments.forEach((att) => {
              attachments.push({
                ...att,
                created_at: comment.created_at,
              });
            });
          }
        });

        if (attachments.length > 0) {
          let assignmentTitle = assignment.title || `Assignment #${assignment.id}`;
          // Remove existing count if present (e.g., "(5)" at the end)
          assignmentTitle = assignmentTitle.replace(/\s*\(\d+\)\s*$/, '');
          // Add the current count
          assignmentTitle = `${assignmentTitle} (${attachments.length})`;

          grouped[assignment.id] = {
            assignment,
            assignmentTitle,
            attachments,
          };
        }
      }
    });
    return grouped;
  }, [communications, data.assignmentsCache, projectId]);

  // Function to handle reattaching selected files
  const handleReattachFiles = async (renameMap: Record<string, string>) => {
    if (selectedFiles.length === 0) {
      console.warn('No files selected for reattaching');
      return;
    }

    setReattachLoading(true);
    try {
      // Prepare attachments array with optional renames
      const attachments = selectedFiles.map((id) => {
        const renamed = renameMap[String(id)];
        return renamed ? { id, name: renamed } : { id };
      });

      const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
      const response = await fetch(buildApiUrl(API_ENDPOINTS.REATTACH_ATTACHMENTS), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          attachments,
          target_id: parseInt(projectId),
        }),
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => ({}))) as { detail?: string };
        console.error('Failed to reattach files:', errorData.detail || errorData);
        throw new Error(`Failed to reattach files: ${response.statusText}`);
      }

      // Clear the selection and refresh the communications
      setSelectedFiles([]);
      setShowFileReattachPopup(false);

      // Clear cache - polling will pick up changes
      try {
        const { clearProjectAssignmentsCache } = await import('@/services/assignments.service');
        await clearProjectAssignmentsCache(projectId);
      } catch (cacheError) {
        console.warn('Failed to clear project assignments cache:', cacheError);
      }

      // Note: Polling mechanism will update UI automatically
      console.log(`Successfully reattached ${selectedFiles.length} files to project ${projectId}`);
    } catch (error) {
      console.error('Error reattaching files:', error);
    } finally {
      setReattachLoading(false);
    }
  };

  const handleSendComment = async (message: string, attachments?: File[]) => {
    try {
      // Validate that we have either a message or attachments
      const hasMessage = message && message.trim().length > 0;
      const hasAttachments = attachments && attachments.length > 0;

      if (!hasMessage && !hasAttachments) {
        console.error('Cannot post empty comment without attachments');
        return;
      }

      // Use FormData to match backend expectation (Form/File fields)
      const formData = new FormData();
      formData.append('comment', message);
      formData.append('public', 'true');

      // Add attachments if any
      if (hasAttachments) {
        attachments.forEach((file) => formData.append('files', file));
      }

      const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
      const response = await fetch(buildApiUrl(API_ENDPOINTS.PROJECT_COMMENTS, { projectId }), {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      if (response.ok) {
        // Clear the project assignment cache - polling will pick up the new comment
        try {
          const { clearProjectAssignmentsCache } = await import('@/services/assignments.service');
          await clearProjectAssignmentsCache(projectId);
        } catch (cacheError) {
          console.warn('Failed to clear project assignments cache:', cacheError);
        }
        // Note: Polling mechanism will update UI automatically within 3 seconds
      } else {
        const errorData = (await response.json().catch(() => ({}))) as { detail?: string };
        console.error('Failed to post comment:', errorData.detail || response.statusText);
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
    }
  };

  // Show loading state for initial data load or comments loading (only if no comments loaded yet)
  if (loading || (commentsLoading && projectComments.length === 0)) {
    return (
      <Card
        isPanel
        disablePadding
        size='none'
        style={{ display: 'flex', gap: 'var(--space-4)', flex: 1 }}
      >
        <CardHeader
          disableNegativeMargins
          cardTitle='Project Communications'
          description='Manage project communications and files.'
        />
        <Card size='none' disablePadding>
          <CardContent
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <EmptyContent
              withIconBox
              icon={<Spinner />}
              size='medium'
              title='Loading communications...'
              description='Please wait while we load the communications for this project'
            />
          </CardContent>
        </Card>
      </Card>
    );
  }

  // Compact variant (original design)
  if (isCompact) {
    return (
      <div
        style={{
          padding: isCompact ? '16px' : '20px',
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: '0',
          overflow: 'visible', // Explicitly prevent scroll bars
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: isCompact ? '8px' : '12px',
            marginBottom: isCompact ? '12px' : '20px',
            cursor: onHeaderClick ? 'pointer' : 'default',
          }}
          onClick={onHeaderClick}
        >
          <IconMessageCircle size={isCompact ? 16 : 20} style={{ color: 'var(--gray-11)' }} />
          <span
            style={{
              fontSize: isCompact ? '0.8rem' : '0.875rem',
              fontWeight: '600',
              color: 'var(--gray-12)',
            }}
          >
            {isCompact ? 'Latest Communications' : 'Communications'}
          </span>
          <span
            style={{
              fontSize: isCompact ? '0.7rem' : '0.75rem',
              color: 'var(--gray-9)',
              backgroundColor: 'var(--gray-3)',
              padding: isCompact ? '1px 4px' : '2px 6px',
              borderRadius: isCompact ? '8px' : '10px',
            }}
          >
            {communications?.count || 0}
          </span>
        </div>

        <div style={{ overflow: 'visible' }}>
          <Chat comments={projectComments.slice(-3)} variant='condensed' maxHeight='none' />
        </div>
      </div>
    );
  }

  // Full variant (new layout with fixed height and submission form)
  return (
    <Card
      isPanel
      disablePadding
      size='none'
      style={{ display: 'flex', gap: 'var(--space-4)', flex: 1 }}
    >
      <CardHeader
        disableNegativeMargins
        // size='medium'
        cardTitle='Project Communications'
        description='Manage project communications and files.'
      />
      <Card size='none' disablePadding>
        <CardContent
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
          }}
        >
          <Chat
            comments={projectComments}
            variant='normal'
            replyEnabled={true}
            attachEnabled={true}
            reattachEnabled={Object.keys(filesByAssignment).length > 0}
            isLocked={isLocked}
            // maxHeight='calc(100vh - var(--space-9) - var(--space-9) - var(--space-9) - var(--space-9) - var(--space-9) - var(--space-9) - var(--space-7))'
            onSendMessage={(message, attachments) => {
              void handleSendComment(message, attachments);
            }}
            onReattachFiles={() => {
              setShowFileReattachPopup(true);
            }}
          />

          {/* File Reattachment Popup */}
          <FileReattachPopup
            isOpen={showFileReattachPopup}
            onClose={() => setShowFileReattachPopup(false)}
            filesByAssignment={filesByAssignment}
            selectedFiles={selectedFiles}
            onSelectionChange={setSelectedFiles}
            onReattach={(renameMap) => {
              void handleReattachFiles(renameMap);
            }}
            loading={reattachLoading}
            title='Reattach Files to Project'
          />
        </CardContent>
      </Card>
    </Card>
  );
};

export default ProjectCommunications;
