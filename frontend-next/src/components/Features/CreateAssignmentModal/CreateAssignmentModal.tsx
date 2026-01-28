'use client';

import { IconX } from '@tabler/icons-react';
import React, { useCallback, useEffect, useState } from 'react';
import { CommonPropertiesForm } from '../AssignmentForms';
import { AssignmentTypeSelector } from './AssignmentTypeSelector';
import { SpecificFormRenderer } from './SpecificFormRenderer';
import { useAssignmentTypesWithIcons } from './hooks';
import type { AssignmentPayload, CreateAssignmentModalProps, LinkedTicket, User } from './types';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  FileFormatIcon,
  type SelectOption,
} from '@/components/ui';
import { getFileInfoFromExtension } from '@/components/ui/FileFormatIcon/FileFormatIcon';
import { useAppData } from '@/context/AppDataContext';
import { api } from '@/lib/api';
import type { Assignment, CommentAttachment } from '@/types/AppData';
import { truncateFilename } from '@/utils/stringUtils';

// Helper function to safely handle errors
const handleError = (err: unknown): Error => {
  return err instanceof Error ? err : new Error(String(err));
};

export const CreateAssignmentModal: React.FC<CreateAssignmentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  projectFiles,
  loadingFiles,
  projectId,
  project,
  projectAssignments = [],
  communications,
}) => {
  const {
    nLocales,
    nLocalesLoading,
    loadNLocales,
    assignmentTypes,
    assignmentTypesLoading,
    getAssignmentTypes,
  } = useAppData();
  const [activeTab, setActiveTab] = useState<string>('');
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const loadingTickets = false; // No longer loading from cache
  const [formData, setFormData] = useState<{
    title: string;
    assignmentType: string;
    inputFileReference: string;
    sourceLocale: string;
    targetDate: string;
    assignedResourceId: string;
    communicationLog: string;
    shareTicketId: string;
    autoTitle: boolean;
    sourceAssignmentId: string;
    targetLocale: string;
    reconciliationFile: string;
    linkedTickets: string[];
    linked_ticket: string;
    parsingTicketId: string;
    backwardResolutionId: string;
    linkedTranslationAssignments: string[];
    parameters?: Record<string, unknown>;
  }>({
    title: '',
    assignmentType: 'assignment_document_parsing',
    inputFileReference: '',
    sourceLocale: '',
    targetDate: '',
    assignedResourceId: '',
    communicationLog: 'create',
    shareTicketId: '',
    autoTitle: true,
    sourceAssignmentId: '',
    targetLocale: '',
    reconciliationFile: '',
    linkedTickets: [],
    linked_ticket: '',
    parsingTicketId: '',
    backwardResolutionId: '',
    linkedTranslationAssignments: [],
  });
  const [, setErrors] = useState<Record<string, string>>({});

  // Compute assignments from props instead of cache
  const assignments = React.useMemo(() => {
    if (!projectAssignments || projectAssignments.length === 0) return [];

    return projectAssignments.filter((assignment) => {
      const assignmentTypeValue =
        typeof assignment.assignment_type === 'string'
          ? assignment.assignment_type
          : assignment.assignment_type?.value;

      switch (formData.assignmentType) {
        case 'assignment_translation':
          // For translation: show parsing/ETL assignments
          return (
            assignmentTypeValue === 'assignment_document_parsing' ||
            assignmentTypeValue === 'assignment_data_etl'
          );
        case 'assignment_translation_review':
          // For review: show translation assignments
          return assignmentTypeValue === 'assignment_translation';
        default:
          return true;
      }
    });
  }, [projectAssignments, formData.assignmentType]);

  const loadingAssignments = false; // No longer loading from cache

  const parsingAssignments = React.useMemo(() => {
    if (!projectAssignments || projectAssignments.length === 0) return [];
    return projectAssignments.filter((assignment) => {
      const assignmentTypeValue =
        typeof assignment.assignment_type === 'string'
          ? assignment.assignment_type
          : assignment.assignment_type?.value;
      return assignmentTypeValue === 'assignment_document_parsing';
    });
  }, [projectAssignments]);

  const backwardResolutionAssignments = React.useMemo(() => {
    if (!projectAssignments || projectAssignments.length === 0) return [];
    return projectAssignments.filter((assignment) => {
      const assignmentTypeValue =
        typeof assignment.assignment_type === 'string'
          ? assignment.assignment_type
          : assignment.assignment_type?.value;
      return assignmentTypeValue === 'assignment_backward_resolution';
    });
  }, [projectAssignments]);

  // Compute communication tickets from props instead of cache
  const communicationTickets = React.useMemo(() => {
    if (!projectAssignments || projectAssignments.length === 0) return [];
    const assignmentsWithCommunication = projectAssignments.filter(
      (assignment) => assignment.communication_ticket,
    );

    // Convert assignments with communication tickets to communication ticket format
    return assignmentsWithCommunication.map((assignment) => ({
      id: assignment.communication_ticket!,
      subject: `Assignment: ${assignment.title}`,
      ticket_type: 'communication_log',
      status: assignment.status,
      assignment_id: assignment.id,
      assignment_title: assignment.title,
    }));
  }, [projectAssignments]);

  // Common properties state for the second tab
  const [commonProperties, setCommonProperties] = useState({
    targetDate: '',
    assignedResourceId: '',
    communicationLog: 'create',
    shareTicketId: '',
    autoTitle: true,
    title: '',
  });

  // Assignment-specific form data state (persists across tab switches)
  const [parsingFormData, setParsingFormData] = useState({
    inputFileReference: '',
    sourceLocale: '',
  });

  const [translationFormData, setTranslationFormData] = useState({
    sourceAssignmentId: '',
    targetLocale: '',
  });

  const [reviewFormData, setReviewFormData] = useState({
    sourceAssignmentId: '',
    targetLocale: '',
  });

  const [reconciliationFormData, setReconciliationFormData] = useState({
    parsingAssignmentId: '',
    targetLocale: '',
    selectedTranslations: [] as string[],
  });

  const [dataETLFormData, setDataETLFormData] = useState({
    selectedFiles: [] as string[],
  });

  const [backwardsResolutionFormData, setBackwardsResolutionFormData] = useState({
    parsingAssignmentId: '',
    targetLocale: '',
    selectedTranslations: [] as string[],
  });

  const [backwardTranslationFormData, setBackwardTranslationFormData] = useState({
    backwardResolutionId: '',
  });

  const [backwardReviewFormData, setBackwardReviewFormData] = useState({
    backwardResolutionId: '',
  });

  // Set default communication ticket sharing based on assignment type
  useEffect(() => {
    if (formData.assignmentType) {
      if (formData.assignmentType === 'assignment_data_etl') {
        // ETL: none
        handleCommonPropertiesChange({ ...commonProperties, communicationLog: 'none' });
      } else if (formData.assignmentType === 'assignment_translation_review') {
        // Review: share (will be set to translation's ticket when translation is selected)
        handleCommonPropertiesChange({ ...commonProperties, communicationLog: 'share' });
      } else {
        // All others: new
        handleCommonPropertiesChange({ ...commonProperties, communicationLog: 'create' });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.assignmentType]);

  // Update share ticket ID when translation is selected in review form
  useEffect(() => {
    if (
      formData.assignmentType === 'assignment_translation_review' &&
      reviewFormData.sourceAssignmentId
    ) {
      const sourceAssignmentId = parseInt(reviewFormData.sourceAssignmentId);

      // Find the source assignment to get its communication ticket ID
      const sourceAssignment = assignments.find((a) => a.id === sourceAssignmentId);
      const communicationTicketId = sourceAssignment?.communication_ticket;

      console.log('🔍 REVIEW FORM: Updating share ticket ID:', {
        sourceAssignmentId,
        sourceAssignment,
        communicationTicketId,
      });

      if (communicationTicketId) {
        handleCommonPropertiesChange({
          ...commonProperties,
          communicationLog: 'share',
          shareTicketId: communicationTicketId.toString(),
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewFormData.sourceAssignmentId, formData.assignmentType, assignments]);

  // Update share ticket ID when backward resolution is selected in backward translation form
  useEffect(() => {
    if (
      formData.assignmentType === 'assignment_backward_translation' &&
      backwardTranslationFormData.backwardResolutionId
    ) {
      const backwardResolutionId = parseInt(backwardTranslationFormData.backwardResolutionId);

      // Find the backward resolution assignment to get its communication ticket ID
      const backwardResolution = assignments.find((a) => a.id === backwardResolutionId);
      const communicationTicketId = backwardResolution?.communication_ticket;

      console.log('🔍 BACKWARD TRANSLATION FORM: Updating share ticket ID:', {
        backwardResolutionId,
        backwardResolution,
        communicationTicketId,
      });

      if (communicationTicketId) {
        handleCommonPropertiesChange({
          ...commonProperties,
          communicationLog: 'share',
          shareTicketId: communicationTicketId.toString(),
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backwardTranslationFormData.backwardResolutionId, formData.assignmentType, assignments]);

  // Update share ticket ID when backward resolution is selected in backward review form
  useEffect(() => {
    if (
      formData.assignmentType === 'assignment_backward_review' &&
      backwardReviewFormData.backwardResolutionId
    ) {
      const backwardResolutionId = parseInt(backwardReviewFormData.backwardResolutionId);

      // Find the backward resolution assignment to get its communication ticket ID
      const backwardResolution = assignments.find((a) => a.id === backwardResolutionId);
      const communicationTicketId = backwardResolution?.communication_ticket;

      console.log('🔍 BACKWARD REVIEW FORM: Updating share ticket ID:', {
        backwardResolutionId,
        backwardResolution,
        communicationTicketId,
      });

      if (communicationTicketId) {
        handleCommonPropertiesChange({
          ...commonProperties,
          communicationLog: 'share',
          shareTicketId: communicationTicketId.toString(),
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backwardReviewFormData.backwardResolutionId, formData.assignmentType, assignments]);

  // Auto-generate title when assignment type changes and autoTitle is enabled
  useEffect(() => {
    if (commonProperties.autoTitle && formData.assignmentType) {
      let autoTitle = '';

      if (formData.assignmentType === 'assignment_document_parsing') {
        autoTitle = 'Document Parsing Assignment';
      } else if (formData.assignmentType === 'assignment_translation_reconciliation') {
        autoTitle = 'Translation Reconciliation Assignment';
      } else if (formData.assignmentType === 'assignment_translation') {
        autoTitle = 'Translation Assignment';
      } else if (formData.assignmentType === 'assignment_review') {
        autoTitle = 'Review Assignment';
      } else {
        autoTitle = 'Assignment';
      }

      // Add timestamp for uniqueness
      const timestamp = new Date().toLocaleDateString();
      const newTitle = `${autoTitle} - ${timestamp}`;

      // Only update if the title is different to avoid infinite loops
      if (commonProperties.title !== newTitle) {
        setCommonProperties((prev) => ({
          ...prev,
          title: newTitle,
        }));
      }
    }
  }, [formData.assignmentType, commonProperties.autoTitle, commonProperties.title]);

  // Handle form submission from individual forms
  const handleFormSubmit = (assignmentData: Record<string, unknown>) => {
    console.log('Form submitted with assignment data:', assignmentData);
    console.log('Common properties:', commonProperties);
    console.log('🔍 FULL COMMON PROPERTIES STATE:', JSON.stringify(commonProperties, null, 2));

    // Debug: Log common properties before merging
    console.log('🔍 ASSIGNMENT CREATION: Common properties:', {
      commonProperties,
      assignedResourceId: commonProperties.assignedResourceId,
      assignedResourceIdType: typeof commonProperties.assignedResourceId,
      targetDate: commonProperties.targetDate,
      communicationLog: commonProperties.communicationLog,
      shareTicketId: commonProperties.shareTicketId,
    });

    // Merge assignment-specific data with common properties
    const mergedData: AssignmentPayload = {
      ...assignmentData,
      // Common properties
      title:
        typeof commonProperties.title === 'string'
          ? commonProperties.title
          : typeof assignmentData.title === 'string'
            ? assignmentData.title
            : 'Assignment',
      target_date:
        typeof commonProperties.targetDate === 'string' ? commonProperties.targetDate : null,
      assignment_type:
        typeof assignmentData.assignment_type === 'string'
          ? assignmentData.assignment_type
          : undefined,
      linked_tickets: Array.isArray(assignmentData.linked_tickets)
        ? (assignmentData.linked_tickets as LinkedTicket[])
        : [],
      file_id: typeof assignmentData.file_id === 'number' ? assignmentData.file_id : null,
      source_locale:
        typeof assignmentData.source_locale === 'string' ? assignmentData.source_locale : null,
      resource_id:
        commonProperties.assignedResourceId === '' || commonProperties.assignedResourceId === 'none'
          ? null
          : (() => {
              const resourceId = parseInt(commonProperties.assignedResourceId);
              console.log('🔍 ASSIGNMENT CREATION: Parsed resource ID:', {
                assignedResourceId: commonProperties.assignedResourceId,
                parsedResourceId: resourceId,
                isNaN: isNaN(resourceId),
              });
              // Return the resource ID as-is and let the backend handle validation
              // The backend should use BIGINT or similar for large IDs
              return isNaN(resourceId) ? null : resourceId;
            })(),
      communication_ticket:
        commonProperties.communicationLog === 'none'
          ? null
          : commonProperties.communicationLog === 'share'
            ? {
                id: parseInt(commonProperties.shareTicketId),
                type: 'existing',
              }
            : {
                id: 0,
                type: 'new',
              },
    } as AssignmentPayload;

    console.log('🔍 ASSIGNMENT CREATION: Merged data:', mergedData);
    console.log('🔍 ASSIGNMENT CREATION: Resource ID in merged data:', mergedData.resource_id);

    const payload: AssignmentPayload = mergedData;

    // Transform payload for translation/review assignments - extract data from linked source assignment
    if (
      payload.assignment_type === 'assignment_translation' ||
      payload.assignment_type === 'assignment_translation_review'
    ) {
      // Extract source assignment ID from linked_tickets
      let srcId = 0;
      if (
        payload.linked_tickets &&
        Array.isArray(payload.linked_tickets) &&
        payload.linked_tickets.length > 0
      ) {
        const firstTicket = payload.linked_tickets[0];
        if (firstTicket && typeof firstTicket === 'object' && 'id' in firstTicket) {
          const ticketId = firstTicket.id;
          srcId = typeof ticketId === 'number' ? ticketId : parseInt(String(ticketId));
        }
      }

      if (srcId) {
        const src = assignments.find((a) => a.id === srcId);

        console.log('🔍 PAYLOAD TRANSFORMATION: Source assignment for review/translation:', {
          srcId,
          src,
          inbound_resid: src?.inbound_resid,
          inbound_file: src?.inbound_file,
          source_locale: src?.source_locale,
          target_locale: src?.target_locale,
        });

        // Extract file_id from inbound_resid or inbound_file
        if (src?.inbound_resid) {
          payload.file_id = parseInt(src.inbound_resid.toString());
        } else if (
          src?.inbound_file &&
          typeof src.inbound_file === 'object' &&
          'id' in src.inbound_file
        ) {
          const fileIdValue = (src.inbound_file as { id: number | string }).id;
          if (typeof fileIdValue === 'number') {
            payload.file_id = fileIdValue;
          } else if (typeof fileIdValue === 'string') {
            const parsedId = parseInt(fileIdValue);
            payload.file_id = isNaN(parsedId) ? null : parsedId;
          } else {
            payload.file_id = null;
          }
        }

        // For translation and review assignments, extract source_locale from linked ticket
        if (src) {
          // Extract source locale from linked assignment
          if (src?.source_locale) {
            const srcLocale = src.source_locale;
            const localeValue =
              typeof srcLocale === 'object'
                ? (srcLocale as { code?: string; name?: string }).code ||
                  (srcLocale as { code?: string; name?: string }).name
                : String(srcLocale);
            payload.source_locale = localeValue || null;
          }

          // For review assignments, also extract target_locale from translation assignment
          if (payload.assignment_type === 'assignment_translation_review' && src.target_locale) {
            payload.target_locale =
              typeof src.target_locale === 'object'
                ? (src.target_locale as { code?: string; name?: string }).code ||
                  (src.target_locale as { code?: string; name?: string }).name
                : String(src.target_locale);
          }

          console.log('🔍 PAYLOAD TRANSFORMATION: Translation/Review assignment extracted:', {
            assignment_type: payload.assignment_type,
            file_id: payload.file_id,
            source_locale: payload.source_locale,
            target_locale: payload.target_locale,
          });
        }
      }
    }

    console.log('🔍 ASSIGNMENT CREATION: Final payload after transformation:', payload);

    // Close the modal immediately after submitting
    onClose();

    // Submit the data
    onSubmit(payload);
  };

  // Handle common properties changes
  const handleCommonPropertiesChange = useCallback(
    (newCommonProperties: {
      targetDate: string;
      assignedResourceId: string;
      communicationLog: string;
      shareTicketId: string;
      autoTitle?: boolean;
      title?: string;
    }) => {
      setCommonProperties((prev) => {
        const updated = {
          ...prev,
          ...newCommonProperties,
        };

        // Auto-generate title if autoTitle is enabled
        if (updated.autoTitle) {
          const assignmentType = formData.assignmentType;
          let autoTitle = '';

          if (assignmentType === 'assignment_document_parsing') {
            autoTitle = 'Document Parsing Assignment';
          } else if (assignmentType === 'assignment_translation_reconciliation') {
            autoTitle = 'Translation Reconciliation Assignment';
          } else if (assignmentType === 'assignment_translation') {
            autoTitle = 'Translation Assignment';
          } else if (assignmentType === 'assignment_review') {
            autoTitle = 'Review Assignment';
          } else {
            autoTitle = 'Assignment';
          }

          // Add timestamp for uniqueness
          const timestamp = new Date().toLocaleDateString();
          updated.title = `${autoTitle} - ${timestamp}`;
        }

        return updated;
      });
    },
    [formData.assignmentType],
  );

  // Handle parsing form changes
  const handleParsingFormChange = (newParsingData: {
    inputFileReference: string;
    sourceLocale: string;
  }) => {
    setParsingFormData(newParsingData);
  };

  // Handle translation form changes
  const handleTranslationFormChange = (newTranslationData: {
    sourceAssignmentId: string;
    targetLocale: string;
  }) => {
    setTranslationFormData(newTranslationData);
  };

  const handleReviewFormChange = (newReviewData: Record<string, unknown>) => {
    setReviewFormData({
      sourceAssignmentId:
        typeof newReviewData.sourceAssignmentId === 'string'
          ? newReviewData.sourceAssignmentId
          : '',
      targetLocale:
        typeof newReviewData.targetLocale === 'string' ? newReviewData.targetLocale : '',
    });
  };

  const handleReconciliationFormChange = (newReconciliationData: Record<string, unknown>) => {
    const translations = Array.isArray(newReconciliationData.selectedTranslations)
      ? newReconciliationData.selectedTranslations.filter(
          (item): item is string => typeof item === 'string',
        )
      : [];
    setReconciliationFormData({
      parsingAssignmentId:
        typeof newReconciliationData.parsingAssignmentId === 'string'
          ? newReconciliationData.parsingAssignmentId
          : '',
      targetLocale:
        typeof newReconciliationData.targetLocale === 'string'
          ? newReconciliationData.targetLocale
          : '',
      selectedTranslations: translations,
    });
  };

  const handleDataETLFormChange = (newDataETLData: Record<string, unknown>) => {
    const files = Array.isArray(newDataETLData.selectedFiles)
      ? newDataETLData.selectedFiles.filter((item): item is string => typeof item === 'string')
      : [];
    setDataETLFormData({
      selectedFiles: files,
    });
  };

  const handleBackwardsResolutionFormChange = (
    newBackwardsResolutionData: Record<string, unknown>,
  ) => {
    const translations = Array.isArray(newBackwardsResolutionData.selectedTranslations)
      ? newBackwardsResolutionData.selectedTranslations.filter(
          (item): item is string => typeof item === 'string',
        )
      : [];
    setBackwardsResolutionFormData({
      parsingAssignmentId:
        typeof newBackwardsResolutionData.parsingAssignmentId === 'string'
          ? newBackwardsResolutionData.parsingAssignmentId
          : '',
      targetLocale:
        typeof newBackwardsResolutionData.targetLocale === 'string'
          ? newBackwardsResolutionData.targetLocale
          : '',
      selectedTranslations: translations,
    });
  };

  const handleBackwardTranslationFormChange = (
    newBackwardTranslationData: Record<string, unknown>,
  ) => {
    setBackwardTranslationFormData({
      backwardResolutionId:
        typeof newBackwardTranslationData.backwardResolutionId === 'string'
          ? newBackwardTranslationData.backwardResolutionId
          : '',
    });
  };

  const handleBackwardReviewFormChange = (newBackwardReviewData: Record<string, unknown>) => {
    setBackwardReviewFormData({
      backwardResolutionId:
        typeof newBackwardReviewData.backwardResolutionId === 'string'
          ? newBackwardReviewData.backwardResolutionId
          : '',
    });
  };

  // Render the appropriate form based on assignment type
  const renderSpecificForm = () => (
    <SpecificFormRenderer
      assignmentType={formData.assignmentType}
      projectId={projectId}
      fileOptions={fileOptions}
      loadingFiles={loadingFiles}
      localeOptions={localeOptions}
      nLocalesLoading={nLocalesLoading}
      loadingAssignments={loadingAssignments}
      assignments={assignments}
      parsingFormData={parsingFormData}
      translationFormData={translationFormData}
      reviewFormData={reviewFormData}
      reconciliationFormData={reconciliationFormData}
      dataETLFormData={dataETLFormData}
      backwardsResolutionFormData={backwardsResolutionFormData}
      backwardTranslationFormData={backwardTranslationFormData}
      backwardReviewFormData={backwardReviewFormData}
      allRelevantAttachments={allRelevantAttachments}
      projectsCache={{
        projects: project ? [project] : [],
      }}
      onParsingFormChange={handleParsingFormChange}
      onTranslationFormChange={handleTranslationFormChange}
      onReviewFormChange={handleReviewFormChange}
      onReconciliationFormChange={handleReconciliationFormChange}
      onDataETLFormChange={handleDataETLFormChange}
      onBackwardsResolutionFormChange={handleBackwardsResolutionFormChange}
      onBackwardTranslationFormChange={handleBackwardTranslationFormChange}
      onBackwardReviewFormChange={handleBackwardReviewFormChange}
      onFormSubmit={handleFormSubmit}
      onCancel={onClose}
    />
  );

  // Extract all relevant attachments from project and assignment comments from props
  const allRelevantAttachments: CommentAttachment[] = React.useMemo(() => {
    if (!communications || !communications.groups) return [];
    // Flatten all attachments from all comments in all groups (project + assignments)
    return communications.groups.flatMap((group) =>
      group.comments.flatMap((comment) => comment.attachments || []),
    );
  }, [communications]);

  // Helper function to build grouped options from communications attachments
  const buildGroupedOptionsFromCommunications = (options?: {
    onlyProject?: boolean;
  }): SelectOption[] => {
    if (!communications || !communications.groups) return [];

    const groupedOptions: SelectOption[] = [];
    const onlyProject = options?.onlyProject ?? false;

    communications.groups
      .filter((group) => !onlyProject || group.type === 'project')
      .forEach((group) => {
        const attachments = group.comments.flatMap((comment) => comment.attachments || []);

        if (attachments.length > 0) {
          // Add group header with actual names
          let groupLabel = '';
          if (group.type === 'project') {
            // Get project name from props
            groupLabel = project?.name || 'Project Files';
          } else {
            // Get assignment name from props.projectAssignments
            const assignment = projectAssignments.find((a) => a.id === group.id);
            groupLabel = assignment?.title || `Assignment ${group.id}`;
          }

          groupedOptions.push({
            value: `group_${group.type}_${group.id}`,
            label: groupLabel,
            disabled: true,
          });

          // Add files from this group with appropriate icons
          // Use unique value combining group info and attachment id to avoid duplicate keys
          // Format: "group_type_groupId_attachmentId" - attachmentId can be extracted by splitting on '_' and taking last part
          attachments.forEach((att) => {
            groupedOptions.push({
              value: `${group.type}_${group.id}_${att.id}`, // Unique value for React key
              label: `  ${truncateFilename(att.file_name, 50, 25, 25)}`,
              // Store attachment data for FileSelect to extract size and mimeType
              attachment: att,
            } as SelectOption);
          });
        }
      });

    return groupedOptions;
  };

  // For parsing assignments, use communications attachments with grouping (as in working commit)
  const fileOptions: SelectOption[] = React.useMemo(() => {
    if (formData.assignmentType === 'assignment_document_parsing') {
      return buildGroupedOptionsFromCommunications({ onlyProject: true });
    } else if (formData.assignmentType === 'assignment_translation_reconciliation') {
      // For reconciliation: only show files from project files_to_translate
      if (!project?.parameters?.files_to_translate) return [];

      const filesToTranslate = Array.isArray(project.parameters.files_to_translate)
        ? project.parameters.files_to_translate
        : [];

      const result: SelectOption[] = [];
      for (const file of filesToTranslate) {
        if (typeof file !== 'object' || file === null) continue;
        const fileObj = file as Record<string, unknown>;
        const fileName = typeof fileObj.file_name === 'string' ? fileObj.file_name : '';
        const extension = fileName.split('.').pop() || '';
        const fileId = fileObj.id;
        const fileInfo = getFileInfoFromExtension(extension);
        if (fileId === undefined || fileId === null) continue;
        let fileIdStr: string;
        if (typeof fileId === 'number') {
          fileIdStr = String(fileId);
        } else if (typeof fileId === 'string') {
          fileIdStr = fileId;
        } else {
          continue;
        }
        result.push({
          value: fileIdStr,
          label: fileName,
          startIcon: (
            <FileFormatIcon
              format={fileInfo?.format}
              color={fileInfo?.color}
              icon={fileInfo?.icon}
              size='2xsmall'
              // showIcon={true}
            />
          ),
        });
      }
      return result;
    } else {
      // For other assignment types: include files from conversations + projectFiles
      const conversationFiles = buildGroupedOptionsFromCommunications();
      const projectFilesOptions = projectFiles.map((file) => ({
        value: file.attachment_id?.toString() || file.id?.toString() || '',
        label: file.file_name || file.name || '',
        attachment: file,
      }));

      // Combine conversation files with project files
      // If there are conversation files, add them first, then add project files
      if (conversationFiles.length > 0) {
        return [...conversationFiles, ...projectFilesOptions];
      }
      return projectFilesOptions;
    }
  }, [formData.assignmentType, communications, project, projectAssignments, projectFiles]);

  // Fetch nLocales and assignment types when modal opens
  useEffect(() => {
    if (isOpen) {
      if (nLocales.length === 0 && !nLocalesLoading) {
        console.log('🌍 CreateAssignmentModal: Loading nLocales as fallback');
        loadNLocales();
      }
      if (assignmentTypes.length === 0 && !assignmentTypesLoading) {
        getAssignmentTypes();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, nLocales.length, nLocalesLoading, assignmentTypes.length, assignmentTypesLoading]);

  // Locale options from nLocales - using locale ID as value for assignment creation
  const localeOptions = React.useMemo(() => {
    if (formData.assignmentType === 'assignment_translation_reconciliation') {
      // For reconciliation: only show locales from project translate array, use locale IDs
      if (!project?.translate) return [];

      // Filter nLocales by project's translate array and use locale IDs
      return nLocales
        .filter((locale: unknown) => {
          if (typeof locale !== 'object' || locale === null) return false;
          const localeObj = locale as Record<string, unknown>;
          const code = typeof localeObj.code === 'string' ? localeObj.code : '';
          const value = typeof localeObj.value === 'string' ? localeObj.value : '';
          const codeOrValue = code || value;
          return project?.translate?.includes(codeOrValue) || false;
        })
        .map((locale: unknown) => {
          if (typeof locale !== 'object' || locale === null) return { value: '', label: '' };
          const localeObj = locale as Record<string, unknown>;
          const id =
            typeof localeObj.id === 'number'
              ? localeObj.id
              : typeof localeObj.id === 'string'
                ? parseInt(localeObj.id)
                : null;
          const value = typeof localeObj.value === 'string' ? localeObj.value : '';
          const finalValue = id !== null && !isNaN(id) ? String(id) : value || '';
          return {
            value: finalValue,
            label: typeof localeObj.label === 'string' ? localeObj.label : '',
          };
        });
    } else {
      // For all assignment types, use locale ID as value for proper backend storage
      return nLocales.map((locale: unknown) => {
        if (typeof locale !== 'object' || locale === null) return { value: '', label: '' };
        const localeObj = locale as Record<string, unknown>;
        const id =
          typeof localeObj.id === 'number'
            ? localeObj.id
            : typeof localeObj.id === 'string'
              ? parseInt(localeObj.id)
              : null;
        const value = typeof localeObj.value === 'string' ? localeObj.value : '';
        const finalValue = id !== null && !isNaN(id) ? String(id) : value || '';
        return {
          value: finalValue,
          label: typeof localeObj.label === 'string' ? localeObj.label : '',
        };
      });
    }
  }, [formData.assignmentType, nLocales, project]);

  // Use assignment types from context with fallback icons
  const assignmentTypesWithIcons = useAssignmentTypesWithIcons(assignmentTypes);

  // Set default assignment type when types are loaded
  useEffect(() => {
    if (assignmentTypesWithIcons.length > 0) {
      const firstType = assignmentTypesWithIcons[0].value;
      if (formData.assignmentType === 'assignment_document_parsing') {
        setFormData((prev) => ({ ...prev, assignmentType: firstType }));
      }
      if (!activeTab) {
        setActiveTab(firstType);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentTypesWithIcons.length]);

  // Locale options from the same source as Create Project modal
  // Using enhancedLocales from useAppData hook

  // Load users from the same organization
  useEffect(() => {
    if (isOpen) {
      loadUsers();
    }
  }, [isOpen]);

  // Reload assignments when assignment type changes - clear source assignment
  useEffect(() => {
    if (
      isOpen &&
      (formData.assignmentType === 'assignment_translation' ||
        formData.assignmentType === 'assignment_translation_review' ||
        formData.assignmentType === 'assignment_translation_reconciliation')
    ) {
      // Clear source assignment when type changes (not needed for reconciliation)
      if (formData.assignmentType !== 'assignment_translation_reconciliation') {
        setFormData((prev) => ({ ...prev, sourceAssignmentId: '' }));
      }
    }
  }, [formData.assignmentType, isOpen]);

  // Clear share ticket when communication log changes
  useEffect(() => {
    if (formData.communicationLog !== 'share') {
      setFormData((prev) => ({ ...prev, shareTicketId: '' }));
    }
  }, [formData.communicationLog]);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const { API_ENDPOINTS, ENABLE_HERMES_API } = await import('@/config/api');
      if (!ENABLE_HERMES_API) {
        setUsers([]);
        return;
      }
      const response = await api.get<{ users: User[] }>(API_ENDPOINTS.USERS);
      if (response.success && response.data) {
        setUsers(response.data.users || []);
      }
    } catch (err) {
      console.error('Error loading users:', handleError(err));
    } finally {
      setLoadingUsers(false);
    }
  };

  // Load functions removed - now using useMemo from props

  // Auto-set source locale for backward resolution from parsing assignment
  // Source should be equal to parsing's source locale
  React.useEffect(() => {
    if (formData.assignmentType === 'assignment_backward_resolution' && formData.parsingTicketId) {
      const parsingAssignment = parsingAssignments.find(
        (a) => a.id.toString() === formData.parsingTicketId,
      );
      const sourceLocale = parsingAssignment?.source_locale;

      if (sourceLocale) {
        const sourceLocaleValue =
          typeof sourceLocale === 'string'
            ? sourceLocale
            : typeof sourceLocale === 'object' && sourceLocale !== null && 'code' in sourceLocale
              ? sourceLocale.code
              : '';
        if (sourceLocaleValue && formData.sourceLocale !== sourceLocaleValue) {
          handleInputChange('sourceLocale', sourceLocaleValue);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.assignmentType, formData.parsingTicketId, parsingAssignments]);

  // Auto-set target locale for backward resolution from linked translations
  // Target should be selectable or set to translation's target locale
  React.useEffect(() => {
    if (
      formData.assignmentType === 'assignment_backward_resolution' &&
      formData.linkedTranslationAssignments &&
      formData.linkedTranslationAssignments.length > 0
    ) {
      const firstLinkedId = parseInt(formData.linkedTranslationAssignments[0]);
      const firstLinkedAssignment = projectAssignments.find(
        (a: Assignment) => a.id === firstLinkedId,
      );
      const targetLocale = firstLinkedAssignment?.target_locale;

      if (targetLocale) {
        const targetLocaleValue =
          typeof targetLocale === 'string'
            ? targetLocale
            : typeof targetLocale === 'object' && targetLocale !== null && 'code' in targetLocale
              ? targetLocale.code
              : '';
        if (targetLocaleValue && formData.targetLocale !== targetLocaleValue) {
          handleInputChange('targetLocale', targetLocaleValue);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.assignmentType, formData.linkedTranslationAssignments, projectAssignments]);

  // Auto-set source and target locales for backward translation from selected resolution
  // For backwards translation: source and target are swapped from the resolution
  React.useEffect(() => {
    if (
      formData.assignmentType === 'assignment_backward_translation' &&
      formData.backwardResolutionId
    ) {
      const selectedResolution = backwardResolutionAssignments.find(
        (a) => a.id.toString() === formData.backwardResolutionId,
      );

      console.log(
        '🔄 useEffect for backward translation - Resolution ID:',
        formData.backwardResolutionId,
      );
      console.log('🔄 useEffect - Found resolution:', selectedResolution);

      if (selectedResolution) {
        console.log('🔄 useEffect - Resolution source_locale:', selectedResolution.source_locale);
        console.log('🔄 useEffect - Resolution target_locale:', selectedResolution.target_locale);
        console.log('🔄 useEffect - Current formData.sourceLocale:', formData.sourceLocale);
        console.log('🔄 useEffect - Current formData.targetLocale:', formData.targetLocale);

        // For backwards translation: source gets resolution's target, target gets resolution's source
        if (selectedResolution.target_locale) {
          const targetLocaleValue =
            typeof selectedResolution.target_locale === 'string'
              ? selectedResolution.target_locale
              : typeof selectedResolution.target_locale === 'object' &&
                  selectedResolution.target_locale !== null &&
                  'code' in selectedResolution.target_locale
                ? selectedResolution.target_locale.code
                : '';
          if (targetLocaleValue && formData.sourceLocale !== targetLocaleValue) {
            console.log(
              '✅ useEffect - Setting sourceLocale to resolution target:',
              targetLocaleValue,
            );
            handleInputChange('sourceLocale', targetLocaleValue);
          }
        }
        if (selectedResolution.source_locale) {
          const sourceLocaleValue =
            typeof selectedResolution.source_locale === 'string'
              ? selectedResolution.source_locale
              : typeof selectedResolution.source_locale === 'object' &&
                  selectedResolution.source_locale !== null &&
                  'code' in selectedResolution.source_locale
                ? selectedResolution.source_locale.code
                : '';
          if (sourceLocaleValue && formData.targetLocale !== sourceLocaleValue) {
            console.log(
              '✅ useEffect - Setting targetLocale to resolution source:',
              sourceLocaleValue,
            );
            handleInputChange('targetLocale', sourceLocaleValue);
          }
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.assignmentType, formData.backwardResolutionId, backwardResolutionAssignments]);

  // Auto-set source and target locales for backward review from selected resolution
  React.useEffect(() => {
    if (formData.assignmentType === 'assignment_backward_review' && formData.backwardResolutionId) {
      const selectedResolution = backwardResolutionAssignments.find(
        (a) => a.id.toString() === formData.backwardResolutionId,
      );

      console.log(
        '🔄 useEffect for backward review - Resolution ID:',
        formData.backwardResolutionId,
      );
      console.log('🔄 useEffect - Found resolution:', selectedResolution);

      if (selectedResolution) {
        console.log('🔄 useEffect - Resolution source_locale:', selectedResolution.source_locale);
        console.log('🔄 useEffect - Resolution target_locale:', selectedResolution.target_locale);
        console.log('🔄 useEffect - Current formData.sourceLocale:', formData.sourceLocale);
        console.log('🔄 useEffect - Current formData.targetLocale:', formData.targetLocale);

        // Copy source locale from resolution
        if (selectedResolution.source_locale) {
          const sourceLocaleValue =
            typeof selectedResolution.source_locale === 'string'
              ? selectedResolution.source_locale
              : typeof selectedResolution.source_locale === 'object' &&
                  selectedResolution.source_locale !== null &&
                  'code' in selectedResolution.source_locale
                ? selectedResolution.source_locale.code
                : '';
          if (sourceLocaleValue && formData.sourceLocale !== sourceLocaleValue) {
            console.log('✅ useEffect - Setting sourceLocale to:', sourceLocaleValue);
            handleInputChange('sourceLocale', sourceLocaleValue);
          }
        }

        // Copy target locale from resolution
        if (selectedResolution.target_locale) {
          const targetLocaleValue =
            typeof selectedResolution.target_locale === 'string'
              ? selectedResolution.target_locale
              : typeof selectedResolution.target_locale === 'object' &&
                  selectedResolution.target_locale !== null &&
                  'code' in selectedResolution.target_locale
                ? selectedResolution.target_locale.code
                : '';
          if (targetLocaleValue && formData.targetLocale !== targetLocaleValue) {
            console.log('✅ useEffect - Setting targetLocale to:', targetLocaleValue);
            handleInputChange('targetLocale', targetLocaleValue);
          }
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.assignmentType, formData.backwardResolutionId, backwardResolutionAssignments]);

  const handleInputChange = useCallback(
    (field: string, value: string | boolean | string[]) => {
      console.log('DEBUG: handleInputChange called with field:', field, 'value:', value);
      setFormData((prev) => {
        const next = { ...prev, [field]: value };

        // Clear error for this field
        setErrors((e) => {
          if (e[field]) {
            return { ...e, [field]: '' };
          }
          return e;
        });

        // Auto-set target locale for review assignments when source assignment is selected
        if (
          field === 'sourceAssignmentId' &&
          value &&
          next.assignmentType === 'assignment_translation_review'
        ) {
          const selectedAssignment = assignments.find(
            (a) => a.id === parseInt(typeof value === 'string' ? value : String(value)),
          );
          if (selectedAssignment?.target_locale) {
            const targetLocaleValue =
              typeof selectedAssignment.target_locale === 'string'
                ? selectedAssignment.target_locale
                : typeof selectedAssignment.target_locale === 'object' &&
                    selectedAssignment.target_locale !== null &&
                    'code' in selectedAssignment.target_locale
                  ? selectedAssignment.target_locale.code
                  : '';
            if (targetLocaleValue) {
              next.targetLocale = targetLocaleValue;
            }
          }
        }

        return next;
      });
    },
    [assignments],
  );

  // ---------------- Submit button enable / disable ----------------
  const isSubmitDisabled = React.useMemo(() => {
    // Common: title must exist (when autoTitle off)
    if (!formData.autoTitle && !formData.title.trim()) return true;

    // Communication share requires ticket id
    if (formData.communicationLog === 'share' && !formData.shareTicketId) return true;

    switch (formData.assignmentType) {
      case 'assignment_document_parsing':
        return !formData.inputFileReference;
      case 'assignment_data_etl':
        return !formData.inputFileReference;
      case 'assignment_translation':
        return !formData.sourceAssignmentId || !formData.targetLocale;
      case 'assignment_translation_review':
        return !formData.sourceAssignmentId;
      case 'assignment_translation_reconciliation':
        return (
          !formData.parsingTicketId ||
          !formData.linkedTickets ||
          formData.linkedTickets.length === 0
        );
      case 'assignment_backward_resolution':
        return !formData.parsingTicketId || !formData.sourceLocale || !formData.targetLocale;
      case 'assignment_backward_translation':
        return !formData.backwardResolutionId || !formData.sourceLocale || !formData.targetLocale;
      case 'assignment_backward_review':
        return !formData.backwardResolutionId || !formData.sourceLocale || !formData.targetLocale;
      default:
        return false;
    }
  }, [formData]);

  if (!isOpen) return null;

  return (
    <DialogRoot open={isOpen} onOpenChange={onClose}>
      <DialogContent className='create-assignment-modal' size='medium'>
        <DialogHeader
          title='Create Assignment'
          endSlot={
            <DialogClose>
              <Button variant='ghost' size='small' isIconOnly>
                <IconX />
              </Button>
            </DialogClose>
          }
        />
        <DialogBody disableScrollArea style={{ padding: 0 }}>
          {/* Two-column layout: Assignment Types (left) + Form (right) */}
          <div className='create-assignment-modal__layout'>
            {/* Left Panel: Assignment Types */}
            <Card
              isPanel
              disablePadding
              variant='contained'
              color='secondary'
              size='small'
              className='create-assignment-modal__panel create-assignment-modal__panel--left'
            >
              <CardHeader
                size='xsmall'
                divider
                fixedHeight='var(--space-8)'
                cardTitle='Assignment Type'
              />
              <CardContent className='create-assignment-modal__panel-content'>
                <AssignmentTypeSelector
                  assignmentTypes={assignmentTypesWithIcons}
                  activeTab={activeTab}
                  onTypeSelect={(typeValue) => {
                    console.log('🔄 SWITCHING TAB:', {
                      from: activeTab,
                      to: typeValue,
                      currentReviewFormData: reviewFormData,
                      currentReconciliationFormData: reconciliationFormData,
                      currentDataETLFormData: dataETLFormData,
                      currentBackwardsResolutionFormData: backwardsResolutionFormData,
                      currentBackwardTranslationFormData: backwardTranslationFormData,
                      currentBackwardReviewFormData: backwardReviewFormData,
                    });
                    setActiveTab(typeValue);
                    setFormData((prev) => ({ ...prev, assignmentType: typeValue }));
                  }}
                />
              </CardContent>
            </Card>

            <Card isPanel disablePadding size='small'>
              <CardHeader
                size='xsmall'
                divider
                fixedHeight='var(--space-8)'
                cardTitle='Specific Properties'
              />

              {renderSpecificForm()}

              {/*/!* Right Panel: Form Content *!/*/}
              {/*<Tabs.Root*/}
              {/*  style={{ display: 'contents' }}*/}
              {/*  value={activePropertiesTab}*/}
              {/*  onValueChange={(value) => {*/}
              {/*    const tab = value === 'common' ? 'common' : 'specific';*/}
              {/*    console.log('🔄 SWITCHING TO TAB:', {*/}
              {/*      currentTab: activePropertiesTab,*/}
              {/*      to: tab,*/}
              {/*      reviewFormData,*/}
              {/*      reconciliationFormData,*/}
              {/*      dataETLFormData,*/}
              {/*      backwardsResolutionFormData,*/}
              {/*    });*/}
              {/*    setActivePropertiesTab(tab);*/}
              {/*  }}*/}
              {/*>*/}
              {/*  <Card*/}
              {/*    isPanel*/}
              {/*    disablePadding*/}
              {/*    variant='surface'*/}
              {/*    size='small'*/}
              {/*    className='create-assignment-modal__panel create-assignment-modal__panel--right'*/}
              {/*  >*/}
              {/*    <CardHeader*/}
              {/*      divider*/}
              {/*      fixedHeight='var(--space-8)'*/}
              {/*      contentProps={{ style: { alignSelf: 'flex-end' } }}*/}
              {/*    >*/}
              {/*      <Tabs.List color='gray' className='tabs__list_header'>*/}
              {/*        <Tabs.Trigger value='specific'>Specific Properties</Tabs.Trigger>*/}
              {/*        <Tabs.Trigger value='common'>Common Properties</Tabs.Trigger>*/}
              {/*      </Tabs.List>*/}
              {/*    </CardHeader>*/}

              {/*    /!*<CardContent className='create-assignment-modal__panel-content'>*!/*/}
              {/*    <Tabs.Content value='specific'>{renderSpecificForm()}</Tabs.Content>*/}
              {/*    <Tabs.Content value='common'>*/}
              {/*      <CommonPropertiesForm*/}
              {/*        users={users}*/}
              {/*        communicationTickets={communicationTickets}*/}
              {/*        loadingUsers={loadingUsers}*/}
              {/*        loadingTickets={loadingTickets}*/}
              {/*        value={commonProperties}*/}
              {/*        onChange={handleCommonPropertiesChange}*/}
              {/*      />*/}
              {/*    </Tabs.Content>*/}
              {/*    /!*</CardContent>*!/*/}
              {/*  </Card>*/}
              {/*</Tabs.Root>*/}
            </Card>

            <Card isPanel disablePadding divider='left' size='small' color='secondary'>
              <CardHeader
                size='xsmall'
                divider
                fixedHeight='var(--space-8)'
                cardTitle='Common Properties'
              />
              <CommonPropertiesForm
                users={users}
                communicationTickets={communicationTickets}
                loadingUsers={loadingUsers}
                loadingTickets={loadingTickets}
                value={commonProperties}
                onChange={handleCommonPropertiesChange}
              />
            </Card>
          </div>
          {/* End Two-column layout */}

          {/* Action Buttons - Only show for forms without their own submit button */}
          {formData.assignmentType !== 'assignment_document_parsing' &&
            formData.assignmentType !== 'assignment_translation' &&
            formData.assignmentType !== 'assignment_translation_review' &&
            formData.assignmentType !== 'assignment_translation_reconciliation' &&
            formData.assignmentType !== 'assignment_data_etl' &&
            formData.assignmentType !== 'assignment_backward_resolution' &&
            formData.assignmentType !== 'assignment_backward_translation' &&
            formData.assignmentType !== 'assignment_backward_review' && (
              <DialogFooter align='right'>
                <DialogClose>
                  <Button type='button' variant='outlined'>
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  type='button'
                  variant='contained'
                  color='primary'
                  disabled={isSubmitDisabled}
                  onClick={() => {
                    // For forms without their own submit button (ETL, reconciliation, etc.)
                    console.log('Global create button clicked for:', formData.assignmentType);
                  }}
                >
                  Create Assignment
                </Button>
              </DialogFooter>
            )}
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};
