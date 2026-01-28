import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AssignmentUpdateData,
  UseAssignmentCommentsResult,
  UseAssignmentDetailsFormResult,
  UseCommunicationLogResult,
} from './types';
import { api } from '@/lib/api';
import { createCommentFn } from '@/services/queriesFn/commentsFn';
import { getRecordIssuesFn, updateIssueStatusFn } from '@/services/queriesFn/issuesFn';
import type { TaskRaw } from '@/services/queriesFn/tasksFn';
import { getTaskByTicketFn } from '@/services/queriesFn/tasksFn';
import type { AppData, Assignment, Comment, Issue } from '@/types/AppData';
import { getStatusConfig } from '@/utils/statusConfig';

export const useAssignmentComments = (
  isOpen: boolean,
  activeTab: string,
  assignment: Assignment | null,
  onAssignmentUpdate?: (updatedAssignment: Assignment) => void,
): UseAssignmentCommentsResult => {
  const [assignmentComments, setAssignmentComments] = useState<Comment[]>([]);
  const fetchLatestCommentsRef = React.useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    if (!isOpen || activeTab !== 'comments' || !assignment?.id) {
      return;
    }

    const fetchLatestComments = async () => {
      try {
        const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
        const url = buildApiUrl(API_ENDPOINTS.ASSIGNMENT_COMMENTS, {
          assignmentId: assignment.id.toString(),
        });

        const response = await fetch(url);
        if (!response.ok) {
          console.error('Failed to refresh comments:', response.status);
          return;
        }

        const result = (await response.json()) as { comments?: Comment[] };
        const newComments: Comment[] = Array.isArray(result.comments) ? result.comments : [];

        // Always update comments, not just when count changes (handles edits/deletes)
        console.log('🔔 Comments fetched:', {
          previous: assignmentComments.length,
          new: newComments.length,
        });

        setAssignmentComments(newComments);

        const projectId = assignment.parent_project?.id || assignment.parent_project_id;
        if (projectId) {
          const { readDataFromStorage, writeDataToStorage } = await import(
            '@/services/mock/localStorage'
          );
          const currentData = readDataFromStorage();

          console.log('📝 Updating cache for assignment', assignment.id, 'in project', projectId);

          const projectIdStr = projectId.toString();

          if (!currentData.assignmentsCache) {
            currentData.assignmentsCache = { assignments: {} };
          }
          if (!currentData.assignmentsCache.assignments) {
            currentData.assignmentsCache.assignments = {};
          }
          if (!currentData.assignmentsCache.assignments[projectIdStr]) {
            console.warn('⚠️ No cache found for project', projectIdStr);
          } else {
            if (!currentData.assignmentsCache.assignments[projectIdStr].response.communications) {
              currentData.assignmentsCache.assignments[projectIdStr].response.communications = {
                project_id: projectId,
                count: 0,
                groups: [],
              };
            }

            const groups =
              currentData.assignmentsCache.assignments[projectIdStr].response.communications.groups;
            const assignmentGroupIndex = groups.findIndex(
              (g) => g.type === 'assignment' && g.id === assignment.id,
            );

            if (assignmentGroupIndex !== -1) {
              groups[assignmentGroupIndex].comments = newComments;
              console.log('✅ Updated existing comments group for assignment', assignment.id);
            } else {
              groups.push({
                id: assignment.id,
                type: 'assignment',
                comments: newComments,
              });
              console.log('✅ Added new comments group for assignment', assignment.id);
            }

            currentData.assignmentsCache.assignments[projectIdStr].response.communications.count =
              groups.reduce((sum, g) => sum + (g.comments?.length || 0), 0);

            writeDataToStorage(currentData);
            console.log(
              '💾 Successfully updated comments cache for assignment',
              assignment.id,
              'with',
              newComments.length,
              'comments',
            );
          }
        }
      } catch (error) {
        console.error('Error refreshing comments:', error);
      }
    };

    // Store fetchLatestComments in ref so handleSendComment can call it
    fetchLatestCommentsRef.current = fetchLatestComments;

    const loadInitialComments = async () => {
      const projectId = assignment.parent_project?.id || assignment.parent_project_id;
      if (projectId) {
        const { readDataFromStorage } = await import('@/services/mock/localStorage');
        const freshData = readDataFromStorage();

        const projectIdStr = projectId.toString();
        const communications =
          freshData.assignmentsCache?.assignments?.[projectIdStr]?.response?.communications;

        console.log('📖 Loading initial comments from cache:', {
          projectId: projectIdStr,
          hasCommunications: !!communications,
          groupsCount: communications?.groups.length || 0,
        });

        if (communications?.groups) {
          const assignmentGroup = communications.groups.find(
            (g) => g.type === 'assignment' && g.id === assignment.id,
          );
          const initialComments = assignmentGroup?.comments || [];
          console.log(
            '📖 Found',
            initialComments.length,
            'comments in cache for assignment',
            assignment.id,
          );
          setAssignmentComments(initialComments);
        } else {
          console.log('📖 No communications in cache, fetching from API');
          // If no cache, fetch from API instead of setting empty array
          await fetchLatestComments();
        }
      } else {
        // If no project ID, fetch from API
        await fetchLatestComments();
      }
    };

    loadInitialComments();

    const intervalId = setInterval(() => {
      void fetchLatestComments();
    }, 3000);

    return () => {
      clearInterval(intervalId);
    };
  }, [
    isOpen,
    activeTab,
    assignment?.id,
    assignment?.parent_project?.id,
    assignment?.parent_project_id,
    assignmentComments.length,
  ]);

  const handleSendComment = useCallback(
    async (message: string, attachments?: File[]) => {
      if (!assignment?.id) return;

      try {
        const hasMessage = message && message.trim().length > 0;
        const hasAttachments = attachments && attachments.length > 0;

        if (!hasMessage && !hasAttachments) {
          console.error('Cannot post empty comment without attachments');
          return;
        }

        const attachmentsData: Array<{ id: string; file_name: string; content: string }> = [];
        if (hasAttachments) {
          for (const file of attachments) {
            const base64 = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  const base64Content = reader.result.split(',')[1];
                  if (base64Content) {
                    resolve(base64Content);
                  } else {
                    reject(new Error('Failed to read file'));
                  }
                } else {
                  reject(new Error('Failed to read file'));
                }
              };
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });

            attachmentsData.push({
              id: `${file.name}-${Date.now()}`,
              file_name: file.name,
              content: base64,
            });
          }
        }

        const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
        const response = await fetch(
          buildApiUrl(API_ENDPOINTS.ASSIGNMENT_COMMENTS, {
            assignmentId: assignment.id.toString(),
          }),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              comment: message || '',
              public: true,
              attachments: attachmentsData,
            }),
          },
        ).catch((err) => {
          console.error('Error submitting comment:', err);
          return new Response(null, { status: 500 });
        });

        if (response.ok) {
          try {
            const projectId = assignment.parent_project?.id || assignment.parent_project_id;

            if (projectId) {
              const { clearProjectAssignmentsCache } = await import(
                '@/services/assignments.service'
              );
              await clearProjectAssignmentsCache(projectId.toString());
            }

            // Immediately fetch fresh comments after posting (don't wait for polling)
            if (fetchLatestCommentsRef.current) {
              console.log('🔄 Immediately fetching fresh comments after posting');
              await fetchLatestCommentsRef.current();
            }

            if (onAssignmentUpdate) {
              onAssignmentUpdate(assignment);
            }
          } catch (cacheError) {
            console.warn('Failed to clear assignment cache:', cacheError);
            // Still try to fetch fresh comments even if cache clearing failed
            if (fetchLatestCommentsRef.current) {
              await fetchLatestCommentsRef.current();
            }
          }
        } else {
          const errorData = (await response.json().catch(() => ({}))) as { detail?: string };
          console.error('Failed to post comment:', errorData.detail || response.statusText);
        }
      } catch (error) {
        console.error('Error submitting comment:', error);
      }
    },
    [assignment, onAssignmentUpdate],
  );

  return {
    assignmentComments,
    handleSendComment,
  };
};

export const useCommunicationLog = (
  isOpen: boolean,
  activeTab: string,
  assignment: Assignment | null,
): UseCommunicationLogResult => {
  const [communicationLogComments, setCommunicationLogComments] = useState<Comment[]>([]);
  const [communicationLogLoading, setCommunicationLogLoading] = useState(false);
  const fetchLatestCommentsRef = React.useRef<(() => Promise<void>) | null>(null);

  const fetchLatestComments = useCallback(async (): Promise<void> => {
    const communicationTicket = assignment?.communication_ticket;
    if (!communicationTicket) {
      return;
    }

    try {
      const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
      const url = buildApiUrl(API_ENDPOINTS.ASSIGNMENT_COMMENTS, {
        assignmentId: communicationTicket.toString(),
      });

      console.log('Fetching communication log comments from:', url);

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch communication log comments: ${response.status}`);
      }

      const result = (await response.json()) as { comments?: Comment[] };
      console.log('Communication log comments response:', result);

      const comments: Comment[] = Array.isArray(result.comments) ? result.comments : [];
      setCommunicationLogComments(comments);
      console.log('Loaded communication log comments:', comments.length);
    } catch (error) {
      console.error('Error refreshing communication log comments:', error);
      setCommunicationLogComments([]);
    }
  }, [assignment?.communication_ticket]);

  // Store fetchLatestComments in ref so handleSendComment can call it
  fetchLatestCommentsRef.current = fetchLatestComments;

  const handleSendComment = useCallback(
    async (message: string, attachments?: File[]) => {
      const communicationTicket = assignment?.communication_ticket;
      if (!communicationTicket) return;

      try {
        const hasMessage = message && message.trim().length > 0;
        const hasAttachments = attachments && attachments.length > 0;

        if (!hasMessage && !hasAttachments) {
          console.error('Cannot post empty comment without attachments');
          return;
        }

        const attachmentsData: Array<{ id: string; file_name: string; content: string }> = [];
        if (hasAttachments) {
          for (const file of attachments) {
            const base64 = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  const base64Content = reader.result.split(',')[1];
                  if (base64Content) {
                    resolve(base64Content);
                  } else {
                    reject(new Error('Failed to read file'));
                  }
                } else {
                  reject(new Error('Failed to read file'));
                }
              };
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });

            attachmentsData.push({
              id: `${file.name}-${Date.now()}`,
              file_name: file.name,
              content: base64,
            });
          }
        }

        const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
        const response = await fetch(
          buildApiUrl(API_ENDPOINTS.ASSIGNMENT_COMMENTS, {
            assignmentId: communicationTicket.toString(),
          }),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              comment: message || '',
              public: true,
              attachments: attachmentsData,
            }),
          },
        ).catch((err) => {
          console.error('Error submitting communication comment:', err);
          return new Response(null, { status: 500 });
        });

        if (response.ok) {
          // Immediately fetch fresh comments after posting (don't wait for polling)
          if (fetchLatestCommentsRef.current) {
            console.log('🔄 Immediately fetching fresh communication comments after posting');
            await fetchLatestCommentsRef.current();
          }
        } else {
          const errorData = (await response.json().catch(() => ({}))) as { detail?: string };
          console.error(
            'Failed to post communication comment:',
            errorData.detail || response.statusText,
          );
        }
      } catch (error) {
        console.error('Error submitting communication comment:', error);
      }
    },
    [assignment?.communication_ticket],
  );

  useEffect(() => {
    const communicationTicket = assignment?.communication_ticket;
    if (isOpen && activeTab === 'issues' && communicationTicket) {
      const loadCommunicationLogComments = async () => {
        setCommunicationLogLoading(true);
        try {
          await fetchLatestComments();
        } catch (error) {
          console.error('Error loading communication log comments:', error);
          setCommunicationLogComments([]);
        } finally {
          setCommunicationLogLoading(false);
        }
      };

      loadCommunicationLogComments();

      // Set up polling for communication comments
      const intervalId = setInterval(() => {
        void fetchLatestComments();
      }, 3000);

      return () => {
        clearInterval(intervalId);
      };
    } else if (!isOpen || activeTab !== 'issues') {
      setCommunicationLogComments([]);
    }

    return undefined;
  }, [isOpen, activeTab, assignment?.communication_ticket, fetchLatestComments]);

  return {
    communicationLogComments,
    communicationLogLoading,
    handleSendComment,
  };
};

export const useAssignmentDetailsForm = (
  isOpen: boolean,
  assignment: Assignment | null,
  customStatuses: Array<{ id: number; name: string; agent_label?: string; description?: string }>,
  users: Array<{ id: number | string; name?: string; email?: string }>,
  getUsers: () => Promise<unknown[]>,
  data: AppData,
  onClose: () => void,
  onAssignmentUpdate?: (updatedAssignment: Assignment) => void,
): UseAssignmentDetailsFormResult => {
  const [formData, setFormData] = useState<AssignmentUpdateData>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen && assignment && customStatuses.length > 0 && users.length > 0) {
      let statusId = assignment.custom_status_id;
      const assignmentCustomStatus =
        'custom_status' in assignment && typeof assignment.custom_status === 'string'
          ? assignment.custom_status
          : undefined;
      if (!statusId && assignmentCustomStatus) {
        const matchingStatus = customStatuses.find(
          (s) => s.agent_label === assignmentCustomStatus || s.name === assignmentCustomStatus,
        );
        if (matchingStatus) {
          statusId = matchingStatus.id;
        }
      }

      let resourceId = assignment.resource;
      if (assignment.resource_user?.email) {
        const matchingUser = users.find(
          (u) => u.email === assignment.resource_user?.email || u.id === assignment.resource,
        );
        if (matchingUser) {
          resourceId =
            typeof matchingUser.id === 'number' ? matchingUser.id : parseInt(matchingUser.id);
        }
      } else if (assignment.resource) {
        const matchingUser = users.find(
          (u) => (typeof u.id === 'number' ? u.id : parseInt(u.id)) === assignment.resource,
        );
        if (!matchingUser) {
          resourceId = undefined;
        }
      }

      setFormData({
        status: assignment.status,
        custom_status_id: statusId,
        resource: resourceId,
        target_date: assignment.target_date,
      });
    }
  }, [isOpen, assignment, customStatuses, users]);

  const handleInputChange = useCallback(
    (field: keyof AssignmentUpdateData, value: string | number | undefined) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: '' }));
      }
    },
    [errors],
  );

  const handleSave = useCallback(async () => {
    if (!assignment) return;

    setSaving(true);
    try {
      const { API_ENDPOINTS } = await import('@/config/api');

      const payload = {
        id: assignment.id,
        custom_status_id: formData.custom_status_id,
        resource_id: formData.resource,
        target_date: formData.target_date,
      };

      const response = await api.patch<Assignment>(
        API_ENDPOINTS.ASSIGNMENT_DETAILS.replace('{assignmentId}', assignment.id.toString()),
        payload,
      );

      if (!response.success) {
        throw new Error('Failed to update assignment');
      }

      if (response.success && response.data) {
        const updatedAssignment = response.data;
        let cachedAssignment = updatedAssignment;
        const updatedParentProject =
          'parent_project' in updatedAssignment &&
          updatedAssignment.parent_project &&
          typeof updatedAssignment.parent_project === 'object' &&
          'id' in updatedAssignment.parent_project
            ? updatedAssignment.parent_project.id
            : undefined;
        const parentProjectId =
          assignment.parent_project_id || updatedParentProject || assignment.parent_project?.id;

        if (parentProjectId) {
          try {
            await getUsers();
            const { updateAssignmentInCache } = await import('@/services/assignments.service');
            cachedAssignment = await updateAssignmentInCache(
              parentProjectId.toString(),
              updatedAssignment,
              data,
            );
          } catch (cacheError) {
            console.error('Failed to update assignment in cache:', cacheError);
          }
        }

        onAssignmentUpdate?.(cachedAssignment);
        onClose();
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to update assignment. Please try again later.';
      setErrors({ general: errorMessage });
    } finally {
      setSaving(false);
    }
  }, [assignment, formData, getUsers, data, onAssignmentUpdate, onClose]);

  const statusOptions = useMemo(() => {
    return customStatuses.map((status) => {
      const statusLabel = status.agent_label || status.name;
      const config = getStatusConfig(statusLabel);
      const IconComponent = config.icon;

      return {
        value: `custom_status-${status.id}`,
        label: statusLabel,
        secondary: status.description || statusLabel,
        startIcon: React.createElement(IconComponent, {
          size: 16,
          style: { color: config.faceColor },
        }),
      };
    });
  }, [customStatuses]);

  const userOptions = useMemo(() => {
    return users.map((user) => {
      const userRecord = user as unknown as Record<string, unknown>;
      const photo_url = typeof userRecord.photo_url === 'string' ? userRecord.photo_url : undefined;
      const avatar = typeof userRecord.avatar === 'string' ? userRecord.avatar : photo_url;
      const first_name =
        typeof userRecord.first_name === 'string' ? userRecord.first_name : undefined;
      const last_name = typeof userRecord.last_name === 'string' ? userRecord.last_name : undefined;

      return {
        value: user.id.toString(),
        label: user.name || user.email || `User #${user.id}`,
        secondary: user.email,
        email: user.email,
        avatar,
        name: user.name,
        first_name,
        last_name,
        photo_url,
      };
    });
  }, [users]);

  return {
    formData,
    errors,
    saving,
    statusOptions,
    userOptions,
    handleInputChange,
    handleSave,
  };
};

interface UseAssignmentIssuesArgs {
  isOpen: boolean;
  assignmentId?: string | undefined;
}

export function useAssignmentIssues({ isOpen, assignmentId }: UseAssignmentIssuesArgs) {
  const [task, setTask] = useState<TaskRaw | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!assignmentId) return;

    setLoading(true);
    setError(null);

    try {
      const taskData = await getTaskByTicketFn(assignmentId);
      console.log('taskData: ', taskData);

      setTask(taskData);

      const issuesData = await getRecordIssuesFn({
        recordUuid: taskData.record_uuid,
        page: 1,
        perPage: 500,
      });

      console.log('issuesData: ', issuesData);

      setIssues(issuesData);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [assignmentId]);

  useEffect(() => {
    if (!isOpen || !assignmentId) return;

    fetchData();

    return () => {
      setTask(null);
      setIssues([]);
      setError(null);
    };
  }, [isOpen, assignmentId, fetchData]);

  const sendComment = async (issueUuid: string, body: string) => {
    try {
      const newComment = await createCommentFn({ uuid: issueUuid, type: 'Issue', body });

      setIssues((prev) =>
        prev.map((issue) =>
          issue.uuid === issueUuid
            ? { ...issue, comments: [...issue.comments, newComment] }
            : issue,
        ),
      );
    } catch (error) {
      console.error('Failed to send comment:', error);
    }
  };

  const handleUpdateIssueStatus = useCallback(
    async (issueUuid: string, status: 'resolved' | 'reopened') => {
      try {
        await updateIssueStatusFn(issueUuid, { status });
        // Refresh issues after status update
        await fetchData();
      } catch (error) {
        console.error('Failed to update issue status:', error);
        throw error; // Re-throw to allow component to handle error (e.g., show toast)
      }
    },
    [fetchData],
  );

  return {
    task,
    issues,
    loading,
    error,
    sendComment,
    refresh: fetchData,
    updateIssueStatus: handleUpdateIssueStatus,
  };
}
