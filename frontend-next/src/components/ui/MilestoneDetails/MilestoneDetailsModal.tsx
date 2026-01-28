'use client';

import { IconX } from '@tabler/icons-react';
import React, { useMemo, useState } from 'react';
import { MilestoneCommentsTab } from './MilestoneCommentsTab';
import { MilestoneDetailsHeader } from './MilestoneDetailsHeader';
import { MilestoneStatusSelector } from './MilestoneStatusSelector';
import { useMilestoneComments, useMilestoneStatus } from './hooks';
import type { FilesByAssignment, MilestoneDetailsModalProps, MilestoneTab } from './types';
import {
  Button,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogRoot,
  FileReattachPopup,
  Flex,
} from '@/components/ui';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { useAppData } from '@/context/AppDataContext';
import type { Assignment, Comment, CommentAttachment } from '@/types/AppData';

interface ProjectFile {
  id?: number | string;
  file_uuid?: string;
  stored_id?: number;
  file_id?: string;
  fileid?: string;
}

export const MilestoneDetailsModal: React.FC<MilestoneDetailsModalProps> = ({
  isOpen,
  onClose,
  milestone,
  projectId,
  projectAssignments,
  onMilestoneUpdate,
}) => {
  const { data, refreshData, getCustomStatuses } = useAppData();
  const [activeTab, setActiveTab] = useState<MilestoneTab>('comments');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [showFileReattachPopup, setShowFileReattachPopup] = useState(false);
  const [reattachLoading, setReattachLoading] = useState(false);

  const { milestoneComments, handleSendComment } = useMilestoneComments(
    isOpen,
    activeTab,
    milestone,
    projectId,
    data,
    onMilestoneUpdate,
  );

  const {
    customStatuses,
    selectedStatus,
    isStatusChanged,
    isUpdatingStatus,
    handleUpdateStatus,
    setSelectedStatus,
  } = useMilestoneStatus(
    isOpen,
    milestone,
    (formType: string) => getCustomStatuses(formType as any),
    onMilestoneUpdate,
  );

  // Get attachments from all project assignments grouped by assignment
  const attachmentsByAssignment = useMemo(() => {
    const grouped: Record<
      number,
      {
        assignmentId: number;
        assignmentTitle: string;
        assignment: Assignment;
        attachments: Array<CommentAttachment & { created_at: string }>;
      }
    > = {};

    // Get communications cache for this project
    const assignmentsCache =
      data.assignmentsCache?.assignments?.[projectId]?.response?.communications;

    if (!assignmentsCache?.groups) {
      return grouped;
    }

    // For each project assignment, find its attachments
    projectAssignments.forEach((assignment) => {
      const assignmentAttachments: Array<CommentAttachment & { created_at: string }> = [];

      // Search through groups and comments for attachments belonging to this assignment
      for (const group of assignmentsCache.groups) {
        // Only process attachments from this specific assignment
        if (group.type === 'assignment' && group.id === assignment.id) {
          const comments: Comment[] = group.comments ?? [];
          for (const comment of comments) {
            if (comment.attachments.length > 0) {
              comment.attachments.forEach((att) => {
                // Add attachment with comment's created_at timestamp
                assignmentAttachments.push({
                  ...att,
                  created_at: comment.created_at,
                });
              });
            }
          }
        }
      }

      if (assignmentAttachments.length > 0) {
        let assignmentTitle = assignment.title || `Assignment #${assignment.id}`;
        // Remove existing count if present (e.g., "(5)" at the end)
        assignmentTitle = assignmentTitle.replace(/\s*\(\d+\)\s*$/, '');
        // Add the current count
        assignmentTitle = `${assignmentTitle} (${assignmentAttachments.length})`;

        grouped[assignment.id] = {
          assignmentId: assignment.id,
          assignmentTitle: assignmentTitle,
          assignment: assignment,
          attachments: assignmentAttachments,
        };
      }
    });

    return grouped;
  }, [projectAssignments, data, projectId]);

  // Get files grouped by assignment for reattachment
  // Filter to only show assignments that match milestone's locales and files
  // This ensures that only relevant files from matching assignments are available for reattachment
  const filesByAssignment: FilesByAssignment = useMemo(() => {
    const transformed: FilesByAssignment = {};

    // Get milestone's languages and files for filtering
    const milestoneLanguages = milestone?.languages || [];
    const milestoneFiles = milestone?.files || [];

    console.log('🔍 [filesByAssignment] Milestone filters:', {
      languages: milestoneLanguages,
      files: milestoneFiles,
      attachmentsCount: Object.keys(attachmentsByAssignment).length,
    });

    // If no languages or files are specified, don't filter
    const shouldFilter = milestoneLanguages.length > 0 || milestoneFiles.length > 0;

    Object.entries(attachmentsByAssignment).forEach(([assignmentId, assignmentData]) => {
      const assignment = assignmentData.assignment;

      if (shouldFilter) {
        // Check if assignment's source or target locale is in milestone's languages
        // Handle locale as either string or object with code property
        const sourceLocaleCode =
          typeof assignment.source_locale === 'string'
            ? assignment.source_locale
            : typeof assignment.source_locale === 'object' &&
                assignment.source_locale !== null &&
                'code' in assignment.source_locale
              ? assignment.source_locale.code
              : '';
        const targetLocaleCode =
          typeof assignment.target_locale === 'string'
            ? assignment.target_locale
            : typeof assignment.target_locale === 'object' &&
                assignment.target_locale !== null &&
                'code' in assignment.target_locale
              ? assignment.target_locale.code
              : '';

        const localeMatches =
          milestoneLanguages.length === 0 ||
          milestoneLanguages.includes(sourceLocaleCode) ||
          milestoneLanguages.includes(targetLocaleCode);

        // Check if assignment's file is in milestone's files
        // Milestone files contains file IDs (UUIDs), need to match against assignment's file_id
        // Assignment may have file_id in parameters or as direct property
        const assignmentParams: Record<string, unknown> =
          typeof assignment.parameters === 'string'
            ? (JSON.parse(assignment.parameters) as Record<string, unknown>)
            : assignment.parameters || {};

        // Try to get file UUID from project files_to_translate
        // The milestone has file_uuid, but assignment only has inbound_file.id (numeric)
        // Need to map inbound_file.id to the file_uuid from project's files_to_translate
        let assignmentFileId = '';

        // First try direct fields
        const assignmentWithFileId = assignment as Assignment & {
          file_id?: string;
          fileid?: string;
          file_uuid?: string;
        };
        const paramsWithFileId = assignmentParams as Record<string, unknown> & {
          file_id?: string;
          fileid?: string;
          file_uuid?: string;
        };
        assignmentFileId =
          assignmentWithFileId.file_id ||
          assignmentWithFileId.fileid ||
          assignmentWithFileId.file_uuid ||
          paramsWithFileId?.file_id ||
          paramsWithFileId?.fileid ||
          paramsWithFileId?.file_uuid ||
          '';

        // If assignment has inbound_resid, try to find the corresponding file in project's files_to_translate
        if (!assignmentFileId && assignment.inbound_resid) {
          const project = data.projectsCache?.projects?.find((p) => p.id === projectId);
          if (project?.parameters?.files_to_translate) {
            // Find the file that matches this assignment's inbound_file.id
            const matchingFile = (project.parameters.files_to_translate as ProjectFile[]).find(
              (f) => {
                // Check if stored_id matches inbound_file.id, or if there's a direct file_id
                return (
                  f.id === assignment.inbound_resid ||
                  f.stored_id === assignment.inbound_resid ||
                  f.file_uuid
                );
              },
            );

            if (matchingFile && matchingFile.file_uuid) {
              assignmentFileId = String(matchingFile.file_uuid);
              console.log('✅ [filesByAssignment] Found file UUID via inbound_file.id:', {
                assignmentId: assignment.id,
                inbound_file_id: assignment.inbound_resid,
                file_uuid: assignmentFileId,
              });
            }
          }
        }

        // Debug: log all possible sources of file ID
        const inboundFileId = assignment.inbound_resid;
        console.log('🔍 [DEBUG] Assignment file lookup:', {
          id: assignment.id,
          title: assignment.title,
          inbound_file_id: typeof inboundFileId === 'number' ? inboundFileId : undefined,
          inbound_resid: assignment.inbound_resid,
          foundFileId: assignmentFileId,
          fullAssignment: 'Assignment object',
        });

        const fileMatches =
          milestoneFiles.length === 0 ||
          milestoneFiles.some((mFile) => {
            // mFile is a file ID from milestone, match against assignment's file_id
            return (
              assignmentFileId && (assignmentFileId === mFile || String(assignmentFileId) === mFile)
            );
          });

        console.log('🔍 [filesByAssignment] Assignment check:', {
          assignmentId,
          assignmentFileId,
          milestoneFiles,
          sourceLoc: assignment.source_locale,
          targetLoc: assignment.target_locale,
          localeMatches,
          fileMatches,
          attachmentCount: assignmentData.attachments.length,
        });

        // Only include if both locale and file match (when filters are specified)
        if (localeMatches && fileMatches) {
          transformed[assignmentId] = {
            assignment: assignmentData.assignment,
            assignmentTitle: assignmentData.assignmentTitle,
            attachments: assignmentData.attachments,
          };
        }
      } else {
        // No filtering - include all
        transformed[assignmentId] = {
          assignment: assignmentData.assignment,
          assignmentTitle: assignmentData.assignmentTitle,
          attachments: assignmentData.attachments,
        };
      }
    });

    console.log('✅ [filesByAssignment] Filtered results:', {
      totalGroups: Object.keys(transformed).length,
      totalFiles: Object.values(transformed).reduce(
        (sum, g) => sum + (g.attachments?.length || 0),
        0,
      ),
    });

    return transformed;
  }, [
    attachmentsByAssignment,
    milestone?.languages,
    milestone?.files,
    data.projectsCache?.projects,
    projectId,
  ]);

  // Flatten filtered files for reattachment - matches assignment modal pattern
  const allAvailableFiles = useMemo(() => {
    const files: CommentAttachment[] = [];
    Object.values(filesByAssignment).forEach((group) => {
      files.push(...group.attachments);
    });
    console.log('📦 [allAvailableFiles] Total files:', files.length);
    return files;
  }, [filesByAssignment]);

  // Handle reattaching selected files to milestone
  const handleReattachFiles = async (
    renameMap: Record<string, string>,
    _commentMessage: string,
  ) => {
    // Use task_id for created milestones, id for drafted ones
    const milestoneTicketId = milestone?.task_id || milestone?.id;
    if (!milestoneTicketId || selectedFiles.length === 0) {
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

      const response = await fetch(buildApiUrl(API_ENDPOINTS.REATTACH_ATTACHMENTS), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          attachments,
          target_id: milestoneTicketId,
        }),
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => ({}))) as { detail?: string };
        console.error('Failed to reattach files:', {
          status: response.status,
          statusText: response.statusText,
          errorData,
        });
        throw new Error(`Failed to reattach files: ${response.status} ${response.statusText}`);
      }

      // Clear the selection and refresh
      setSelectedFiles([]);
      setShowFileReattachPopup(false);

      // Clear cache and refetch (silent, like assignments)
      try {
        const { clearProjectAssignmentsCache, fetchProjectAssignments } = await import(
          '@/services/assignments.service'
        );
        await clearProjectAssignmentsCache(projectId);
        await fetchProjectAssignments(projectId);
        await refreshData();
      } catch (cacheError) {
        console.warn('Failed to refresh cache after reattach:', cacheError);
      }

      // Trigger update
      if (onMilestoneUpdate) {
        onMilestoneUpdate();
      }
    } catch (error) {
      console.error('Error reattaching files:', error);
    } finally {
      setReattachLoading(false);
    }
  };

  if (!isOpen) return null;

  const formattedDueDate = milestone?.due_date
    ? new Date(milestone.due_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : undefined;

  return (
    <>
      <DialogRoot open={isOpen} onOpenChange={onClose}>
        <DialogContent size='medium' style={{ height: '95vh', maxWidth: '900px' }}>
          <DialogHeader
            title={milestone?.name || 'Milestone Details'}
            subtitle={formattedDueDate ? `Due: ${formattedDueDate}` : undefined}
            endSlot={
              <Flex gap='2' align='center'>
                <MilestoneStatusSelector
                  customStatuses={customStatuses}
                  selectedStatus={selectedStatus}
                  isStatusChanged={isStatusChanged}
                  isUpdatingStatus={isUpdatingStatus}
                  onStatusChange={setSelectedStatus}
                  onUpdateStatus={handleUpdateStatus}
                />
                <DialogClose>
                  <Button variant='ghost' size='small' isIconOnly>
                    <IconX size={20} />
                  </Button>
                </DialogClose>
              </Flex>
            }
          />
          <DialogBody disableScrollArea>
            <MilestoneDetailsHeader activeTab={activeTab} onTabChange={setActiveTab} />

            {activeTab === 'comments' && (
              <MilestoneCommentsTab
                milestoneComments={milestoneComments}
                allAvailableFiles={allAvailableFiles}
                onSendComment={handleSendComment}
                onReattachFiles={() => setShowFileReattachPopup(true)}
              />
            )}
          </DialogBody>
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
        title='Reattach Files to Milestone'
      />
    </>
  );
};
