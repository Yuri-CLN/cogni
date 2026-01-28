'use client';

import { IconDeviceFloppy, IconX } from '@tabler/icons-react';
import React, { useEffect, useMemo, useState } from 'react';
import { AssignmentIssuesTab } from './AssigmentIssues/AssignmentIssuesTab';
import { AssignmentCommentsTab } from './AssignmentCommentsTab';
import { AssignmentDetailsHeader } from './AssignmentDetailsHeader';
import { AssignmentDetailsTab } from './AssignmentDetailsTab';
import { AutomationsList } from './AutomationsList';
import { useAssignmentComments, useAssignmentDetailsForm, useAssignmentIssues } from './hooks';
import type { AssignmentDetailsModalProps, AssignmentTab, FilesByAssignment } from './types';
import {
  Button,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  FileReattachPopup,
  Spinner,
} from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { useAccess } from '@/hooks';
import { ACCESS_KEYS } from '@/permissions';
import type { Assignment, CommentAttachment, CustomStatus } from '@/types/AppData';

export const AssignmentDetailsModal: React.FC<AssignmentDetailsModalProps> = ({
  isOpen,
  onClose,
  assignment,
  projectId: propProjectId,
  onAssignmentUpdate,
}) => {
  const { canManage } = useAccess(ACCESS_KEYS.TASKS);
  const { data, getUsers, getCustomStatuses, getUsersFromCache, getCustomStatusesFromCache } =
    useAppData();
  const [activeTab, setActiveTab] = useState<AssignmentTab>('details');
  const [customStatuses, setCustomStatuses] = useState<CustomStatus[]>([]);
  const users = getUsersFromCache();
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [reattachLoading, setReattachLoading] = useState(false);
  const [showFileReattachPopup, setShowFileReattachPopup] = useState(false);

  const { assignmentComments, handleSendComment } = useAssignmentComments(
    isOpen,
    activeTab,
    assignment,
    onAssignmentUpdate,
  );

  const {
    issues,
    loading: issuesLoading,
    sendComment: sendIssueComment,
    refresh: refreshIssues,
    updateIssueStatus: updateIssueStatus,
  } = useAssignmentIssues({
    isOpen: isOpen,
    assignmentId: assignment?.id?.toString(),
  });

  const { formData, errors, saving, statusOptions, userOptions, handleInputChange, handleSave } =
    useAssignmentDetailsForm(
      isOpen,
      assignment,
      customStatuses,
      users,
      getUsers,
      data,
      onClose,
      onAssignmentUpdate,
    );

  const allAvailableFiles: CommentAttachment[] = useMemo(() => {
    const projectId = assignment?.parent_project?.id || assignment?.parent_project_id;
    if (!projectId) return [];

    const currentProjectId = projectId.toString();
    const currentProjectCache =
      data.assignmentsCache?.assignments?.[currentProjectId]?.response?.communications;

    if (!currentProjectCache?.groups) return [];

    const projectFiles: CommentAttachment[] = [];
    currentProjectCache.groups.forEach((group) => {
      group.comments.forEach((comment) => {
        if (comment.attachments) {
          comment.attachments.forEach((attachment) => {
            if (!projectFiles.some((f) => f.id === attachment.id)) {
              projectFiles.push(attachment);
            }
          });
        }
      });
    });

    return projectFiles;
  }, [assignment?.parent_project?.id, assignment?.parent_project_id, data.assignmentsCache]);

  const filesByAssignment: FilesByAssignment = useMemo(() => {
    if (!assignment?.id || !data.assignmentsCache) return {};

    interface FileWithComment extends CommentAttachment {
      commentDate?: string;
      created_at?: string;
    }

    const groupedFiles: Record<
      string,
      { files: FileWithComment[]; title?: string; assignmentData?: Assignment }
    > = {};

    Object.entries(data.assignmentsCache.assignments || {}).forEach(([projectId, projectCache]) => {
      const communications = projectCache.response?.communications;
      const assignments = projectCache.response?.assignments || [];

      if (communications?.groups) {
        communications.groups.forEach((group) => {
          group.comments.forEach((comment) => {
            if (comment.attachments) {
              comment.attachments.forEach((attachment) => {
                let sourceKey: string;
                let title: string | undefined;

                if (group.type === 'assignment' && group.id) {
                  const assignmentData = assignments.find((a) => a.id === group.id);
                  title = assignmentData?.title || `Assignment #${group.id}`;
                  sourceKey = `assignment_${group.id}`;
                } else {
                  title = `Project #${projectId}`;
                  sourceKey = `project_${projectId}`;
                }

                if (!groupedFiles[sourceKey]) {
                  const assignmentData =
                    group.type === 'assignment' && group.id
                      ? assignments.find((a) => a.id === group.id)
                      : undefined;
                  groupedFiles[sourceKey] = { files: [], title, assignmentData };
                }

                const exists = groupedFiles[sourceKey].files.some((f) => f.id === attachment.id);
                if (!exists) {
                  const fileWithComment: FileWithComment = {
                    ...attachment,
                    commentDate: comment.created_at,
                  };
                  groupedFiles[sourceKey].files.push(fileWithComment);
                }
              });
            }
          });
        });
      }
    });

    const transformed: FilesByAssignment = {};

    Object.entries(groupedFiles).forEach(([sourceKey, sourceData]) => {
      const assignmentData = sourceData.assignmentData;
      if (assignmentData) {
        let assignmentTitle = sourceData.title || `Assignment #${assignmentData.id}`;
        assignmentTitle = assignmentTitle.replace(/\s*\(\d+\)\s*$/, '');
        assignmentTitle = `${assignmentTitle} (${sourceData.files.length})`;

        transformed[sourceKey] = {
          assignment: assignmentData,
          assignmentTitle: assignmentTitle,
          attachments: sourceData.files.map((file) => ({
            ...file,
            created_at: (file.commentDate || file.created_at) as string,
          })),
        };
      }
    });

    return transformed;
  }, [assignment?.id, data.assignmentsCache]);

  const handleReattachFiles = async (
    renameMap: Record<string, string>,
    _commentMessage: string,
  ) => {
    if (!assignment?.id || selectedFiles.length === 0) {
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
          target_id: assignment.id,
        }),
      }).catch((err) => {
        console.error('Error reattaching files:', err);
        return new Response(null, { status: 500 });
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => ({}))) as { detail?: string };
        console.error('Failed to reattach files:', errorData);
        throw new Error(`Failed to reattach files: ${response.statusText}`);
      }

      setSelectedFiles([]);
      setShowFileReattachPopup(false);

      try {
        const { clearProjectAssignmentsCache } = await import('@/services/assignments.service');
        const projectId = assignment.parent_project?.id || assignment.parent_project_id;

        if (projectId) {
          await clearProjectAssignmentsCache(projectId.toString());
        }
      } catch (cacheError) {
        console.warn('Failed to clear assignment cache:', cacheError);
      }

      if (onAssignmentUpdate) {
        onAssignmentUpdate(assignment);
      }
    } catch (error) {
      console.error('Error reattaching files:', error);
    } finally {
      setReattachLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const loadStatuses = async () => {
        const statuses = await getCustomStatuses('assignments');
        setCustomStatuses(statuses);
      };
      loadStatuses();
    }
  }, [isOpen, getCustomStatuses]);

  useEffect(() => {
    if (isOpen && assignment) {
      const cachedUsers = getUsersFromCache();
      const cachedStatuses = getCustomStatusesFromCache();

      if (cachedUsers.length === 0) {
        getUsers();
      }

      if (cachedStatuses.length === 0) {
        getCustomStatuses().then(() => {
          const statuses = getCustomStatusesFromCache();
          setCustomStatuses(statuses);
        });
      }
    }
  }, [
    isOpen,
    assignment,
    getUsers,
    getCustomStatuses,
    getUsersFromCache,
    getCustomStatusesFromCache,
  ]);

  if (!isOpen || !assignment) return null;

  return (
    <>
      <DialogRoot open={isOpen} onOpenChange={onClose}>
        <DialogContent size='medium' style={{ height: '95vh', maxWidth: '800px' }}>
          <DialogHeader
            title='Assignment Details'
            subtitle={`#${assignment.id}`}
            endSlot={
              <DialogClose>
                <Button variant='ghost' size='small' isIconOnly>
                  <IconX />
                </Button>
              </DialogClose>
            }
          />
          <DialogBody disableScrollArea>
            <AssignmentDetailsHeader activeTab={activeTab} onTabChange={setActiveTab} />

            {activeTab === 'details' && (
              <AssignmentDetailsTab
                assignment={assignment}
                data={data}
                formData={formData}
                customStatuses={customStatuses}
                statusOptions={statusOptions}
                userOptions={userOptions}
                errors={errors}
                onInputChange={handleInputChange}
              />
            )}

            {activeTab === 'actions' && (
              <AutomationsList
                assignmentId={assignment?.id}
                assignmentType={
                  typeof assignment?.assignment_type === 'string'
                    ? assignment.assignment_type
                    : typeof assignment?.assignment_type === 'object' &&
                        assignment?.assignment_type !== null &&
                        'value' in assignment.assignment_type
                      ? (assignment.assignment_type as { value: string }).value
                      : undefined
                }
                projectId={
                  propProjectId?.toString() ||
                  (assignment?.parent_project?.id || assignment?.parent_project_id)?.toString()
                }
                projectFiles={allAvailableFiles}
              />
            )}

            {activeTab === 'comments' && (
              <AssignmentCommentsTab
                assignmentComments={assignmentComments}
                allAvailableFiles={allAvailableFiles}
                onSendComment={handleSendComment}
                onReattachFiles={() => setShowFileReattachPopup(true)}
              />
            )}

            {activeTab === 'issues' && (
              <AssignmentIssuesTab
                issues={issues}
                loading={issuesLoading}
                onSendComment={sendIssueComment}
                onRefresh={refreshIssues}
                onUpdateIssueStatus={updateIssueStatus}
              />
            )}
          </DialogBody>

          {activeTab === 'details' && (
            <DialogFooter align='right'>
              <DialogClose>
                <Button variant='outlined' size='medium'>
                  Cancel
                </Button>
              </DialogClose>
              {canManage && (
                <Button
                  color='secondary'
                  variant='contained'
                  size='medium'
                  onClick={() => void handleSave()}
                  disabled={saving}
                  startIcon={saving ? <Spinner size='1' /> : <IconDeviceFloppy />}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              )}
            </DialogFooter>
          )}
        </DialogContent>
      </DialogRoot>

      <FileReattachPopup
        isOpen={showFileReattachPopup}
        onClose={() => setShowFileReattachPopup(false)}
        filesByAssignment={filesByAssignment}
        selectedFiles={selectedFiles}
        onSelectionChange={setSelectedFiles}
        onReattach={(renameMap, commentMessage) => {
          void handleReattachFiles(renameMap, commentMessage);
        }}
        loading={reattachLoading}
        title='Reattach Files to Assignment'
      />
    </>
  );
};
