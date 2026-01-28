'use client';

import { IconRefresh } from '@tabler/icons-react';
import { useParams } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Terminal, { ColorMode, TerminalInput, TerminalOutput } from 'react-terminal-ui';
import { BatchEditAssignmentsHeader } from './BatchEditAssignmentsHeader';
import { BatchEditAssignmentsTable } from './BatchEditAssignmentsTable';
import { EditCard } from './EditCard';
import { RowPropertiesCard } from './RowPropertiesCard';
import { ScopeConfigCard } from './ScopeConfigCard';
import { useSourceLocaleOptions, useTargetLocaleOptions } from './hooks';
import type {
  AIAdditionAssignment,
  AIUpdateAssignment,
  BatchEditAssignmentData,
  BatchEditAssignmentsProps,
  FileToTranslate,
  LinkedTicket,
  Locale,
} from './types';
import { type FileInfo, formatAuxLinkorder, getFileInfo } from './utils';
import {
  Card,
  type ChangeRecord,
  DialogBody,
  DialogContent,
  DialogRoot,
  DialogTitle,
  Grid,
  ScrollArea,
  UpdatingDataset,
  VisuallyHidden,
} from '@/components/ui';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api';
import { useAppData } from '@/context/AppDataContext';
import { useToast } from '@/hooks/use-toast';
import { fetchProjectAssignments } from '@/services/assignments.service';
import type { Assignment } from '@/types/AppData';
import { truncateFilename } from '@/utils/stringUtils';

const handleError = (err: unknown): Error => {
  return err instanceof Error ? err : new Error(String(err));
};

// BatchEditProgressModal component
interface BatchEditProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  terminalLines: string[];
  isCreatingAssignments: boolean;
  isRefreshing: boolean;
}

const BatchEditProgressModal: React.FC<BatchEditProgressModalProps> = ({
  isOpen,
  onClose,
  terminalLines,
  isCreatingAssignments,
  isRefreshing,
}) => {
  // Check if process is complete (last line contains success message)
  const isComplete = useMemo(() => {
    if (terminalLines.length === 0) return false;
    const lastLine = terminalLines[terminalLines.length - 1];
    return (
      lastLine.includes('✅ All operations completed successfully!') ||
      lastLine.includes('All operations completed')
    );
  }, [terminalLines]);

  // Handle dialog close with validation
  const handleDialogClose = (open: boolean) => {
    if (!open) {
      // Prevent closing during creation or refresh process
      if (isCreatingAssignments || isRefreshing) {
        console.log('⚠️ Cannot close dialog while processing');
        return;
      }
      // Allow closing if process is complete
      onClose();
    }
  };

  // Handle terminal input (for closing after completion)
  const handleTerminalInput = (_input: string) => {
    // After completion, any input closes the modal
    if (isComplete && !isCreatingAssignments && !isRefreshing) {
      onClose();
    }
  };

  // Convert terminal lines to TerminalOutput components
  const terminalChildren = [
    ...terminalLines.map((line, index) => (
      <TerminalOutput key={`line-${index}`}>{line}</TerminalOutput>
    )),
    isRefreshing && (
      <TerminalOutput key='refreshing'>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <IconRefresh size={16} className='animate-spin' />
          <span>Refreshing project data...</span>
        </div>
      </TerminalOutput>
    ),
    // Show completion message and input prompt
    isComplete && !isCreatingAssignments && !isRefreshing && (
      <TerminalOutput key='completion-message'>{'\n'}Press any key to close...</TerminalOutput>
    ),
    // Show input prompt only when complete
    isComplete && !isCreatingAssignments && !isRefreshing && <TerminalInput key='input' />,
  ].filter(Boolean);

  return (
    <DialogRoot open={isOpen} onOpenChange={handleDialogClose}>
      <DialogContent
        size='large'
        style={{
          maxWidth: '900px',
          maxHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
        }}
        onPointerDownOutside={(e) => {
          // Prevent closing during creation or refresh
          if (isCreatingAssignments || isRefreshing) {
            e.preventDefault();
          }
        }}
        onEscapeKeyDown={(e) => {
          // Prevent closing during creation or refresh
          if (isCreatingAssignments || isRefreshing) {
            e.preventDefault();
          }
        }}
      >
        <VisuallyHidden>
          <DialogTitle>Workflow assignment creation progress</DialogTitle>
        </VisuallyHidden>
        <DialogBody disableScrollArea={true} style={{ padding: 0 }}>
          <Terminal
            name='Workflow Assignment Creation'
            colorMode={ColorMode.Dark}
            redBtnCallback={() => {
              if (!isCreatingAssignments && !isRefreshing) {
                handleDialogClose(false);
              }
            }}
            onInput={handleTerminalInput}
          >
            {terminalChildren}
          </Terminal>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

export const BatchEditAssignments: React.FC<BatchEditAssignmentsProps> = ({
  assignments: propsAssignments,
  onClose,
  onSave,
}) => {
  const params = useParams();
  const projectIdFromUrl = params?.id as string;

  const { data, nLocales, loadNLocales, users, getUsers } = useAppData();
  const { toast, success: toastSuccess, error: toastError } = useToast();

  // Local state for assignments - load them independently with pagination
  // Initialize with propsAssignments if available to avoid empty state on first render
  const [assignments, setAssignments] = useState<Assignment[]>(propsAssignments || []);
  const [isLoadingAssignments, setIsLoadingAssignments] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [, setTotalCount] = useState(0);
  const [, setTotalPages] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const pageSize = 100; // Maximum per_page allowed by API

  // Load initial page of assignments when component mounts or projectId changes
  useEffect(() => {
    const loadAssignments = async () => {
      if (!projectIdFromUrl) {
        console.warn('⚠️ BatchEditAssignments: No projectId, cannot load assignments');
        setIsLoadingAssignments(false);
        // Use props if available
        if (propsAssignments && propsAssignments.length > 0) {
          setAssignments(propsAssignments);
          setTotalCount(propsAssignments.length);
          setTotalPages(1);
          setHasNextPage(false);
        }
        return;
      }

      try {
        console.log(
          '🔄 BatchEditAssignments: Loading first page of assignments for project:',
          projectIdFromUrl,
        );
        setIsLoadingAssignments(true);
        const result = await fetchProjectAssignments(projectIdFromUrl, {
          per_page: pageSize,
          page: 1,
        });
        console.log('🔄 BatchEditAssignments: Loaded assignments:', {
          projectId: projectIdFromUrl,
          assignmentsCount: result.assignments.length,
          totalCount: result.total_count,
          totalPages: result.total_pages,
          currentPage: 1,
        });
        setAssignments(result.assignments);
        setTotalCount(result.total_count);
        setTotalPages(result.total_pages);
        setCurrentPage(1);
        setHasNextPage(result.total_pages > 1);
      } catch (error) {
        console.error('❌ BatchEditAssignments: Error loading assignments:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        toastError({
          title: 'Failed to load assignments',
          description: errorMessage,
        });
        // Fallback to props if available
        if (propsAssignments && propsAssignments.length > 0) {
          console.log('⚠️ BatchEditAssignments: Using props assignments as fallback');
          setAssignments(propsAssignments);
          setTotalCount(propsAssignments.length);
          setTotalPages(1);
          setHasNextPage(false);
        }
      } finally {
        setIsLoadingAssignments(false);
      }
    };

    loadAssignments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectIdFromUrl]);

  // Load more assignments (next page)
  const handleLoadMore = useCallback(async () => {
    if (!projectIdFromUrl || isLoadingMore || !hasNextPage) {
      return;
    }

    try {
      console.log('🔄 BatchEditAssignments: Loading next page:', currentPage + 1);
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;
      const result = await fetchProjectAssignments(projectIdFromUrl, {
        per_page: pageSize,
        page: nextPage,
      });
      console.log('🔄 BatchEditAssignments: Loaded next page:', {
        page: nextPage,
        assignmentsCount: result.assignments.length,
        totalCount: result.total_count,
        totalPages: result.total_pages,
      });

      // Append new assignments to existing ones
      setAssignments((prev) => [...prev, ...result.assignments]);
      setCurrentPage(nextPage);
      setHasNextPage(nextPage < result.total_pages);
    } catch (error) {
      console.error('❌ BatchEditAssignments: Error loading more assignments:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      toastError({
        title: 'Failed to load more assignments',
        description: errorMessage,
      });
    } finally {
      setIsLoadingMore(false);
    }
  }, [projectIdFromUrl, currentPage, hasNextPage, isLoadingMore, toastError]);

  useEffect(() => {
    if (nLocales.length === 0) {
      loadNLocales();
    }
  }, [nLocales.length, loadNLocales]);

  useEffect(() => {
    if (users.length === 0) {
      getUsers();
    }
  }, [users.length, getUsers]);

  const getFileInfoForAssignment = useCallback(
    (assignment: Assignment): FileInfo => {
      if (!assignment.inbound_resid || !assignment.parent_project_id) {
        return { name: null, url: null };
      }
      const projectId = assignment.parent_project_id.toString();
      return getFileInfo(assignment, projectId, data);
    },
    [data],
  );

  const getFileName = useCallback(
    (fileId: number | null, projectId: string): string => {
      if (!fileId) return '-';
      const projectsCache = data.projectsCache?.projects || [];
      const project = projectsCache.find((p) => p.id === projectId);
      const filesToTranslate = project?.parameters?.files_to_translate || [];
      const fileObject = filesToTranslate.find((file: FileToTranslate) => file.id === fileId);
      return fileObject?.file_name || `File ${String(fileId ?? '')}`;
    },
    [data],
  );

  const transformedData = useMemo(() => {
    console.log('🔄 BatchEditAssignments: Transforming assignments:', {
      assignmentsCount: assignments.length,
      assignments: assignments.map((a) => ({ id: a.id, title: a.title })),
    });
    return assignments.map((assignment, index) => {
      const fileId =
        assignment.inbound_resid ||
        (assignment.inbound_file &&
        typeof assignment.inbound_file === 'object' &&
        'id' in assignment.inbound_file
          ? (assignment.inbound_file as { id?: number }).id
          : null) ||
        null;

      const sourceLocale = assignment.source_locale
        ? typeof assignment.source_locale === 'string'
          ? assignment.source_locale
          : assignment.source_locale.code
        : null;

      const targetLocale = assignment.target_locale
        ? typeof assignment.target_locale === 'string'
          ? assignment.target_locale
          : assignment.target_locale.code
        : null;

      const isBackwardAssignment =
        assignment.assignment_type === 'assignment_backward_resolution' ||
        assignment.assignment_type === 'assignment_backward_translation';

      let finalSourceLocale = sourceLocale;
      let finalTargetLocale = targetLocale;

      if (isBackwardAssignment) {
        finalSourceLocale = targetLocale;
        finalTargetLocale = sourceLocale;
      }

      return {
        id: assignment.id,
        assigned_resource_id:
          assignment.resource_user?.id || assignment.assignee?.id || assignment.resource || null,
        assignment_type:
          typeof assignment.assignment_type === 'string'
            ? assignment.assignment_type
            : assignment.assignment_type?.value || '',
        source_locale: finalSourceLocale,
        target_locale: finalTargetLocale,
        target_date: assignment.target_date || null,
        present: true,
        order: assignment.id || index + 1,
        communication_ticket: {
          id: assignment.communication_ticket || assignment.id || 0,
          type: 'existing',
        },
        linked_tickets: assignment.linked_ticketid
          ? [
              {
                id: assignment.linked_ticketid,
                type: 'existing',
                connection: 'primary',
              },
            ]
          : [],
        file_id: fileId,
        title: assignment.title || `Assignment ${String(assignment.id ?? '')}`,
        description: assignment.title || '',
        target_languages: targetLocale ? [targetLocale] : [],
      };
    });
  }, [assignments]);

  const dataset = useMemo(
    () =>
      new UpdatingDataset<BatchEditAssignmentData>(transformedData, {
        oldRecordsColumns: ['id'],
        newRecordsColumns: ['order', 'linked_tickets'],
        indexColumn: 'id',
      }),
    [transformedData],
  );

  const [updateTrigger, setUpdateTrigger] = useState(0);
  const [scopeConfigCollapsed, setScopeConfigCollapsed] = useState(false);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'template' | 'chat'>('template');
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
  const [editableRowData, setEditableRowData] = useState<BatchEditAssignmentData | null>(null);
  const [showTerminalModal, setShowTerminalModal] = useState(false);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [isCreatingAssignments, setIsCreatingAssignments] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isUpdatingAndCreating, setIsUpdatingAndCreating] = useState(false);

  const batchData = useMemo(() => {
    const result = dataset.resultingDataset;
    console.log('🔄 BatchEditAssignments: batchData computed:', {
      batchDataCount: result.length,
      transformedDataCount: transformedData.length,
      updateTrigger,
    });
    return result;
  }, [dataset, updateTrigger, transformedData.length]);
  const changedCells = useMemo(
    () =>
      dataset.changedCells.map((c) => {
        const value: unknown = c.newValue;
        return {
          rowIndex: c.rowIndex,
          field_name: c.field,
          value,
        };
      }),
    [dataset, updateTrigger],
  );
  const accumulatedEdits = useMemo(
    () =>
      dataset.accumulatedEditUpdates.map((e) => {
        const value: unknown = e.finalValue;
        return {
          rowIndex: e.rowIndex,
          field_name: e.field,
          value,
        };
      }),
    [dataset, updateTrigger],
  );

  const sourceLocaleOptions = useSourceLocaleOptions(projectIdFromUrl, data, nLocales, assignments);
  const targetLocaleOptions = useTargetLocaleOptions(projectIdFromUrl, data, nLocales, assignments);

  const languageOptions = useMemo(() => {
    const project = data.projectsCache?.projects?.find((p) => p.id === projectIdFromUrl);
    const projectLocaleCodes = project?.translate || [];
    const availableLocales = nLocales || [];
    const filteredLocales = availableLocales.filter((locale): locale is Locale => {
      if (
        typeof locale !== 'object' ||
        locale === null ||
        !('code' in locale) ||
        !('value' in locale)
      ) {
        return false;
      }
      const localeObj = locale as Locale;
      const code = localeObj.code || localeObj.value;
      return projectLocaleCodes.includes(String(code));
    });
    const assignmentLocales = Array.from(
      new Set(
        assignments
          .map((a) => {
            if (typeof a.target_locale === 'string') return a.target_locale;
            if (
              a.target_locale &&
              typeof a.target_locale === 'object' &&
              'code' in a.target_locale
            ) {
              const localeObj = a.target_locale as { code?: string; value?: string };
              return localeObj.code || localeObj.value || null;
            }
            return null;
          })
          .filter((locale): locale is string => Boolean(locale)),
      ),
    );
    const assignmentLocaleIds = assignmentLocales.map((localeCode: string) => {
      if (/^\d+$/.test(localeCode)) return String(localeCode);
      const locale = availableLocales.find(
        (l): l is Locale =>
          typeof l === 'object' &&
          l !== null &&
          ((l as Locale).code === localeCode || (l as Locale).value === localeCode),
      );
      return locale?.id ? String(locale.id) : String(localeCode);
    });
    const allLocaleIds = Array.from(
      new Set([
        ...filteredLocales.map((locale: Locale) => String(locale.id)),
        ...assignmentLocaleIds,
      ]),
    );
    return allLocaleIds.map((localeId) => {
      const locale = availableLocales.find(
        (l): l is Locale =>
          typeof l === 'object' && l !== null && String((l as Locale).id) === String(localeId),
      );
      return {
        value: String(localeId),
        label: locale?.label || `Locale ${String(localeId ?? '')}`,
      };
    });
  }, [projectIdFromUrl, data, nLocales, assignments]);

  const fileOptions = useMemo(() => {
    const project = data.projectsCache?.projects?.find((p) => p.id === projectIdFromUrl);
    const assignmentFiles = Array.from(
      new Set(
        assignments
          .map((a) => a.inbound_resid)
          .filter((fileRef): fileRef is number => Boolean(fileRef)),
      ),
    );
    const parameterFiles =
      project?.parameters?.files_to_translate
        ?.filter((file): file is FileToTranslate => Boolean(file && file.id))
        ?.map((file: FileToTranslate) => file.id) || [];
    const allFileIds = Array.from(new Set([...assignmentFiles, ...parameterFiles])).filter(
      (fileId): fileId is number => fileId !== undefined && fileId !== null,
    );
    return allFileIds.map((fileId) => {
      const parameterFile = project?.parameters?.files_to_translate?.find(
        (file: FileToTranslate) => file.id === fileId,
      );
      if (parameterFile) {
        return {
          value: fileId.toString(),
          label: truncateFilename(parameterFile.file_name, 40, 20, 17),
        };
      }
      const assignment = assignments.find((a) => a.inbound_resid === fileId);
      const fileInfo = assignment ? getFileInfoForAssignment(assignment) : null;
      const fileName = fileInfo?.name || `File ${String(fileId ?? '')}`;
      return {
        value: fileId.toString(),
        label: truncateFilename(fileName, 40, 20, 17),
      };
    });
  }, [projectIdFromUrl, data, assignments, getFileInfoForAssignment]);

  const aiChatContext = useMemo(() => {
    const project = data.projectsCache?.projects?.find((p) => p.id === projectIdFromUrl);
    const projectLocaleCodes = project?.translate || [];
    const availableLocales = nLocales || [];
    const filteredLocales = availableLocales.filter(
      (locale): locale is Locale =>
        typeof locale === 'object' &&
        locale !== null &&
        'code' in locale &&
        'value' in locale &&
        projectLocaleCodes.includes(String((locale as Locale).code || (locale as Locale).value)),
    );
    const assignmentLocales = Array.from(
      new Set(
        assignments
          .map((a) => a.target_locale)
          .filter((locale): locale is string => Boolean(locale)),
      ),
    );
    const assignmentLocaleIds = assignmentLocales.map((localeCode: string) => {
      if (/^\d+$/.test(localeCode)) return String(localeCode);
      const locale = availableLocales.find(
        (l): l is Locale =>
          typeof l === 'object' &&
          l !== null &&
          ((l as Locale).code === localeCode || (l as Locale).value === localeCode),
      );
      return locale?.id ? String(locale.id) : String(localeCode);
    });
    const allLocaleIds = Array.from(
      new Set([
        ...filteredLocales.map((locale: Locale) => String(locale.id)),
        ...assignmentLocaleIds,
      ]),
    );
    const filteredLocaleIds =
      selectedLanguages.length > 0
        ? allLocaleIds.filter((localeId: string) => {
            const locale = availableLocales.find(
              (l): l is Locale =>
                typeof l === 'object' &&
                l !== null &&
                String((l as Locale).id) === String(localeId),
            );
            return locale && selectedLanguages.includes(String(locale.code || locale.value));
          })
        : allLocaleIds;

    return {
      locales: filteredLocaleIds
        .map((localeId: string) => {
          const locale = availableLocales.find(
            (l): l is Locale =>
              typeof l === 'object' && l !== null && String((l as Locale).id) === String(localeId),
          );
          return locale;
        })
        .filter(Boolean),
      users: users.filter((user) => {
        if (user.hc_roles && Array.isArray(user.hc_roles)) {
          return user.hc_roles.some(
            (role) => role === 'user_translator' || role === 'user_manager',
          );
        }
        return false;
      }),
      files: (() => {
        const assignmentFiles = Array.from(
          new Set(
            assignments
              .map((a) => a.inbound_resid)
              .filter((fileRef): fileRef is number => Boolean(fileRef)),
          ),
        );
        const parameterFiles =
          project?.parameters?.files_to_translate?.map((file) => file.id) || [];
        const allFileIds = Array.from(new Set([...assignmentFiles, ...parameterFiles]));
        const filteredFileIds =
          selectedFiles.length > 0
            ? allFileIds.filter((fileId) => selectedFiles.includes(fileId))
            : allFileIds;

        return filteredFileIds.map((fileId) => {
          const parameterFile = project?.parameters?.files_to_translate?.find(
            (file) => file.id === fileId,
          );
          if (parameterFile) {
            return {
              id: parameterFile.id,
              name: parameterFile.file_name,
              file_size: parameterFile.file_size,
              file_type: parameterFile.file_type,
              word_count: parameterFile.word_count,
              source_language: parameterFile.source_language,
              target_languages: parameterFile.target_languages,
              methodology: parameterFile.methodology,
            };
          }
          const assignment = assignments.find((a) => a.inbound_resid === fileId);
          const fileInfo = assignment ? getFileInfoForAssignment(assignment) : null;
          const fileName = fileInfo?.name || `File ${fileId}`;
          const fileIdNumber: number = fileId;
          return {
            id: fileIdNumber,
            name: fileName,
            file_size: null,
            file_type: null,
            word_count: null,
            source_language: null,
            target_languages: [],
            methodology: null,
            file_uuid: null,
          };
        });
      })(),
      assignments: batchData.map((assignment) => ({
        id: assignment.id,
        assignment_type: assignment.assignment_type,
        target_locale: assignment.target_locale,
        source_locale: assignment.source_locale,
        description: assignment.description,
        assigned_resource_id: assignment.assigned_resource_id,
      })),
      projectInfo: project
        ? {
            id: project.id,
            name: project.name,
            targetDate: project.targetDate,
            customStatus: project.customStatus,
            priority: project.priority,
          }
        : null,
    };
  }, [
    projectIdFromUrl,
    data,
    nLocales,
    assignments,
    selectedLanguages,
    selectedFiles,
    users,
    batchData,
    getFileInfoForAssignment,
  ]);

  const handleAISendMessage = useCallback((message: string) => {
    console.log('💬 AI Message:', message);
  }, []);

  const handleAIAdditionRequest = useCallback(
    (additionRequest: unknown) => {
      console.log('➕ AI Addition Request:', additionRequest);
      if (
        additionRequest &&
        typeof additionRequest === 'object' &&
        'assignments' in additionRequest
      ) {
        const request = additionRequest as { assignments?: AIAdditionAssignment[] };
        if (request.assignments && Array.isArray(request.assignments)) {
          const newRows = request.assignments.map(
            (assignment: AIAdditionAssignment): BatchEditAssignmentData => ({
              id:
                typeof assignment.id === 'number'
                  ? assignment.id
                  : typeof assignment.id === 'string'
                    ? parseInt(assignment.id)
                    : null,
              order: assignment.order || 1,
              assignment_type: assignment.assignment_type,
              target_locale: assignment.target_locale,
              source_locale: assignment.source_locale,
              assigned_resource_id: assignment.assigned_resource_id
                ? typeof assignment.assigned_resource_id === 'number'
                  ? assignment.assigned_resource_id
                  : parseInt(String(assignment.assigned_resource_id))
                : null,
              title:
                assignment.title || assignment.description || `Assignment ${assignment.id}` || '',
              description: assignment.description || '',
              target_date: assignment.target_date || null,
              file_id: assignment.file_id || null,
              // aux_order, aux_commorder, aux_linkorder are not part of BatchEditAssignmentData
              communication_ticket: assignment.communication_ticket || null,
              linked_tickets: assignment.linked_tickets || [],
              present: assignment.present || false,
            }),
          );
          dataset.pushAddedRows(newRows);
          setUpdateTrigger((prev) => prev + 1);
          console.log('Added', newRows.length, 'new assignments to dataset');
        }
      }
    },
    [dataset],
  );

  const handleAIUpdateRequest = useCallback(
    (updateRequest: unknown) => {
      console.log('🔄 AI Update Request:', updateRequest);
      if (updateRequest && typeof updateRequest === 'object' && 'assignments' in updateRequest) {
        const request = updateRequest as { assignments?: AIUpdateAssignment[] };
        if (request.assignments && Array.isArray(request.assignments)) {
          request.assignments.forEach((updateData: AIUpdateAssignment) => {
            const assignmentId = updateData.assignment_id;
            const updates: Record<string, unknown> = { ...updateData };
            delete updates.assignment_id;

            const assignmentIndex = batchData.findIndex(
              (assignment) => assignment.id?.toString() === assignmentId?.toString(),
            );

            if (assignmentIndex !== -1) {
              const changeRecords: ChangeRecord[] = [];

              Object.keys(updates).forEach((fieldName) => {
                const newValue = updates[fieldName];
                const oldValue = (batchData[assignmentIndex] as unknown as Record<string, unknown>)[
                  fieldName
                ];

                if (newValue !== oldValue) {
                  changeRecords.push({
                    rowIndex: assignmentIndex,
                    field_name: fieldName,
                    value: newValue,
                  });
                }
              });

              if (changeRecords.length > 0) {
                dataset.pushChange(changeRecords);
                console.log(
                  `Applied ${changeRecords.length} updates to assignment ${assignmentId}`,
                );
              }
            } else {
              console.warn(`Assignment with ID ${assignmentId} not found in batch data`);
            }
          });

          setUpdateTrigger((prev) => prev + 1);
          console.log('Applied', request.assignments.length, 'assignment updates');
        }
      }
    },
    [batchData, dataset],
  );

  // const handleSave = async () => {
  //   try {
  //     toast({
  //       title: 'Creating Assignments',
  //       description: 'Creating assignments one by one...',
  //       variant: 'default',
  //     });
  //
  //     const formattedAdditions = dataset.formattedExportAdditions;
  //
  //     if (formattedAdditions.length === 0) {
  //       toast({
  //         title: 'No Assignments',
  //         description: 'No assignments to create!',
  //         variant: 'destructive',
  //       });
  //       return;
  //     }
  //
  //     // Transform to API format using workflow structure
  //     const assignments = formattedAdditions.map(
  //       (addition): AssignmentAddition => ({
  //       title: addition.title || addition.description || `Assignment ${addition.order}`,
  //       description: addition.description || '',
  //       assignment_type: addition.assignment_type || 'assignment_translation',
  //       source_locale: addition.source_locale || null,
  //       target_locale: addition.target_locale || null,
  //       target_languages: addition.target_languages || [],
  //       target_date: addition.target_date || null,
  //       resource_id: addition.assigned_resource_id || null,
  //       file_id: addition.file_id || null,
  //       linked_tickets: addition.linked_tickets || [],
  //       communication_ticket: addition.communication_ticket || null,
  //         order: addition.order || 0,
  //       }),
  //     );
  //
  //     // Get project ID from URL parameters
  //     const projectId = projectIdFromUrl;
  //
  //     const response = await fetch(
  //       buildApiUrl(API_ENDPOINTS.ASSIGNMENTS.replace('{projectId}', projectId)),
  //       {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify({
  //           assignments,
  //         }),
  //       },
  //     );
  //
  //     if (!response.ok) {
  //       throw new Error(`HTTP error! status: ${response.status}`);
  //     }
  //
  //     const result = (await response.json()) as {
  //       success?: boolean;
  //       created_tickets?: Array<{ id: number | string }>;
  //       errors?: string[];
  //     };
  //     if (result.success) {
  //       dataset.clearChanges();
  //       setUpdateTrigger((prev) => prev + 1);
  //
  //       toast({
  //         title: '✅ Assignments Created',
  //         description: `Successfully created ${result.created_tickets?.length || 0} assignments!`,
  //         variant: 'default',
  //       });
  //
  //       setTimeout(() => {
  //         onClose();
  //       }, 1500);
  //     } else {
  //       toast({
  //         title: 'Creation Failed',
  //         description: `Failed to create assignments: ${result.errors?.join(', ') || 'Unknown error'}`,
  //         variant: 'destructive',
  //       });
  //     }
  //
  //     return result;
  //   } catch (error) {
  //     const errorObj = handleError(error);
  //     console.error('Error calling batch endpoint:', errorObj);
  //     toast({
  //       title: 'Creation Error',
  //       description: `Error creating assignments: ${errorObj.message}`,
  //       variant: 'destructive',
  //     });
  //   }
  // };

  const handleRowClick = (index: number) => {
    setSelectedRowIndex(index);
    const rowData = batchData[index];

    const matchTargetLocale = (localeValue: string): string => {
      if (!localeValue) return '';

      const matchedLocale = nLocales.find((locale) => {
        const idStr = locale.id != null ? String(locale.id) : undefined;
        return locale.code === localeValue || locale.value === localeValue || idStr === localeValue;
      });

      if (matchedLocale) {
        return matchedLocale.id != null ? String(matchedLocale.id) : '';
      }

      return '';
    };

    let sourceLocale = rowData.source_locale;
    if (!sourceLocale && rowData.file_id) {
      const projectId = projectIdFromUrl;
      const projectsCache = data.projectsCache?.projects || [];
      const project = projectsCache.find((p) => p.id === projectId);

      if (project?.parameters?.files_to_translate) {
        const fileObject = project.parameters.files_to_translate.find(
          (file: FileToTranslate) => file.id === rowData.file_id,
        );
        if (fileObject?.source_language) {
          const sourceLanguageId =
            nLocales.find(
              (locale) =>
                locale.code === fileObject.source_language ||
                locale.value === fileObject.source_language,
            )?.id || fileObject.source_language;
          sourceLocale =
            typeof sourceLanguageId === 'string'
              ? sourceLanguageId
              : sourceLanguageId
                ? String(sourceLanguageId)
                : null;
        }
      }
    }

    const adjustedRowData: BatchEditAssignmentData = {
      ...rowData,
      target_locale: matchTargetLocale(rowData.target_locale || '') || null,
      source_locale: matchTargetLocale(rowData.source_locale || '') || null,
      assigned_resource_id:
        typeof rowData.assigned_resource_id === 'number'
          ? String(rowData.assigned_resource_id)
          : rowData.assigned_resource_id || null,
    };

    console.log('🔍 Adjusted row data:', {
      originalSourceLocale: rowData.source_locale,
      originalTargetLocale: rowData.target_locale,
      adjustedSourceLocale: adjustedRowData.source_locale,
      adjustedTargetLocale: adjustedRowData.target_locale,
      adjustedRowData,
    });

    setEditableRowData(adjustedRowData);
  };

  const handleAutoUpdate = useCallback(
    (newData?: Partial<BatchEditAssignmentData>) => {
      if (selectedRowIndex !== null && editableRowData) {
        const dataToUse = newData ? { ...editableRowData, ...newData } : editableRowData;
        const originalData = batchData[selectedRowIndex];
        const changeRecords: ChangeRecord[] = [];

        const normalizeValue = (value: unknown): unknown => {
          if (value === null || value === undefined || value === '') {
            return null;
          }
          return value;
        };

        const fieldsToSkip = new Set([
          'status',
          'assignment_type',
          'communication_ticket',
          'target_languages',
          'linked_tickets',
          'file_id',
          'order',
          'present',
        ]);

        Object.keys(dataToUse).forEach((fieldStr) => {
          if (fieldsToSkip.has(fieldStr)) {
            return;
          }

          const field = fieldStr as keyof BatchEditAssignmentData;
          if (!(field in dataToUse) || !(field in originalData)) {
            return;
          }

          const newValue = normalizeValue(dataToUse[field]);
          const oldValue = normalizeValue(originalData[field]);

          if (newValue !== oldValue) {
            // ChangeRecord.value is typed as 'any', so we can safely assign any value
            const fieldValue: unknown = dataToUse[field];
            changeRecords.push({
              rowIndex: selectedRowIndex,
              field_name: fieldStr,
              value: fieldValue,
            });
          }
        });

        if (changeRecords.length > 0) {
          dataset.pushChange(changeRecords);
          setUpdateTrigger((prev) => prev + 1);
        }
      }
    },
    [selectedRowIndex, editableRowData, batchData, dataset],
  );

  // const handleUpdateRowProperties = () => {
  //   if (selectedRowIndex !== null && editableRowData) {
  //     const originalData = batchData[selectedRowIndex];
  //     const changeRecords: ChangeRecord[] = [];
  //
  //     const normalizeValue = (value: unknown): unknown => {
  //       if (value === null || value === undefined || value === '') {
  //         return null;
  //       }
  //       return value;
  //     };
  //
  //     Object.keys(editableRowData).forEach((field) => {
  //       if (
  //         field === 'status' ||
  //         field === 'assignment_type' ||
  //         field === 'communication_ticket' ||
  //         field === 'target_languages' ||
  //         field === 'linked_tickets' ||
  //         field === 'file_id' ||
  //         field === 'order' ||
  //         field === 'present'
  //       ) {
  //         return;
  //       }
  //
  //       const editableRecord = editableRowData as unknown as Record<string, unknown>;
  //       const originalRecord = originalData as unknown as Record<string, unknown>;
  //       const newValue = normalizeValue(editableRecord[field]);
  //       const oldValue = normalizeValue(originalRecord[field]);
  //
  //       if (newValue !== oldValue) {
  //         changeRecords.push({
  //           rowIndex: selectedRowIndex,
  //           field_name: field,
  //           value: editableRecord[field],
  //         });
  //       }
  //     });
  //
  //     if (changeRecords.length > 0) {
  //       dataset.pushChange(changeRecords);
  //       setUpdateTrigger((prev) => prev + 1);
  //     }
  //
  //     const updatedData = dataset.resultingDataset[selectedRowIndex];
  //     setEditableRowData({ ...updatedData });
  //   }
  // };

  // const handleBulkUpdate = async () => {
  //   try {
  //     const updates = dataset.accumulatedEditUpdates;
  //
  //     console.log('🔍 Raw updates from dataset:', updates);
  //     console.log('🔍 Updates count:', updates.length);
  //
  //     if (updates.length === 0) {
  //       toast({
  //         title: 'No Changes',
  //         description: 'No changes to update!',
  //         variant: 'default',
  //       });
  //       return;
  //     }
  //
  //     const groupedUpdates = updates.reduce(
  //       (acc, update) => {
  //         const indexValue: unknown = update.indexValue;
  //         const indexValueStr = typeof indexValue === 'string' || typeof indexValue === 'number'
  //           ? String(indexValue)
  //           : '';
  //         const assignmentId = parseInt(indexValueStr, 10);
  //       const finalValueUnknown: unknown = update.finalValue;
  //       const indexValueUnknown: unknown = update.indexValue;
  //       console.log('🔍 Processing update:', {
  //         assignmentId,
  //         field: update.field,
  //         finalValue: finalValueUnknown,
  //           indexValue: indexValueUnknown,
  //         });
  //
  //       if (!acc[assignmentId]) {
  //           acc[assignmentId] = { id: assignmentId };
  //           console.log('🔍 Created new group for assignment:', assignmentId);
  //         }
  //
  //         let backendField = update.field;
  //         if (update.field === 'assigned_resource_id') {
  //           backendField = 'resource_id';
  //         }
  //
  //         if (
  //           update.field === 'status' ||
  //           update.field === 'assignment_type' ||
  //           update.field === 'communication_ticket' ||
  //           update.field === 'target_languages' ||
  //           update.field === 'linked_tickets' ||
  //           update.field === 'file_id' ||
  //           update.field === 'order' ||
  //           update.field === 'present'
  //         ) {
  //           console.log('🔍 Skipping unsupported field:', update.field);
  //           return acc; // Skip unsupported fields
  //         }
  //
  //         const finalValue: unknown = update.finalValue;
  //         (acc[assignmentId] as Record<string, unknown>)[backendField] = finalValue;
  //         console.log('🔍 Added field to group:', {
  //           assignmentId,
  //           backendField,
  //           finalValue: finalValueUnknown,
  //         });
  //         return acc;
  //       },
  //       {} as Record<number, Record<string, unknown>>,
  //     );
  //
  //     console.log('🔍 Final grouped updates:', groupedUpdates);
  //     console.log('🔍 Grouped updates count:', Object.keys(groupedUpdates).length);
  //
  //     // Transform to API format
  //     const bulkUpdateData = {
  //       assignments: Object.values(groupedUpdates),
  //     };
  //
  //     console.log('🔍 Bulk update request:', bulkUpdateData);
  //     console.log('🔍 Individual assignment updates:', Object.values(groupedUpdates));
  //     console.log('🔍 Number of assignments to update:', Object.keys(groupedUpdates).length);
  //     console.log('🔍 Assignment IDs to update:', Object.keys(groupedUpdates));
  //     console.log('🔍 Bulk update URL:', buildApiUrl(API_ENDPOINTS.ASSIGNMENTS_BULK_UPDATE));
  //
  //     const response = await fetch(buildApiUrl(API_ENDPOINTS.ASSIGNMENTS_BULK_UPDATE), {
  //       method: 'PATCH',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify(bulkUpdateData),
  //     });
  //
  //     const result = (await response.json()) as {
  //       status?: string;
  //       updated_count?: number;
  //       assignment_ids?: number[];
  //       updated_assignments?: Assignment[];
  //       message?: string;
  //     };
  //
  //     console.log('🔍 Bulk update response:', result);
  //     console.log('🔍 Response fields:', {
  //       status: result.status,
  //       updated_count: result.updated_count,
  //       assignment_ids: result.assignment_ids,
  //       updated_assignments: result.updated_assignments?.length || 0,
  //       has_updated_assignments: !!result.updated_assignments,
  //       updated_assignments_details:
  //         result.updated_assignments?.map((a) => {
  //           const assignment: unknown = a;
  //           const assignmentObj = assignment as {
  //             id?: number;
  //             custom_status?: unknown;
  //             resource_user?: { id?: number };
  //           };
  //           return {
  //             id: assignmentObj.id,
  //             custom_status: assignmentObj.custom_status,
  //             resource: assignmentObj.resource_user?.id,
  //           };
  //         }) || [],
  //     });
  //
  //     if (result.status === 'success' || (result.updated_count ?? 0) > 0) {
  //       if (result.updated_assignments && result.updated_assignments.length > 0) {
  //         console.log('🔍 Received updated assignments:', result.updated_assignments.length);
  //         console.log(
  //           '🔍 Updated assignment IDs:',
  //           result.updated_assignments.map((a: Assignment) => a.id),
  //         );
  //
  //         try {
  //           const { updateAssignmentInCache } = await import('@/services/assignments.service');
  //           const projectId = projectIdFromUrl;
  //
  //           // Update each assignment in cache sequentially to avoid race conditions
  //           // We need to read fresh data after each write
  //           for (const updatedAssignment of result.updated_assignments) {
  //             try {
  //               console.log('🔄 Updating cache for assignment:', updatedAssignment.id);
  //               // Don't pass cached data - force it to read fresh from localStorage each time
  //               await updateAssignmentInCache(projectId, updatedAssignment);
  //               console.log('✅ Updated assignment in cache:', updatedAssignment.id);
  //             } catch (cacheError) {
  //               const errorObj = handleError(cacheError);
  //               console.error(
  //                 '❌ Failed to update assignment in cache:',
  //                 updatedAssignment.id,
  //                 errorObj,
  //               );
  //             }
  //           }
  //         } catch (error) {
  //           const errorObj = handleError(error);
  //           console.error('Error updating cache:', errorObj);
  //         }
  //       }
  //
  //       toast({
  //         title: 'Success',
  //         description: `Successfully updated ${result.updated_count || 0} assignments!`,
  //         variant: 'default',
  //       });
  //
  //       // Clear all changes from dataset
  //       dataset.clearChanges();
  //       setUpdateTrigger((prev) => prev + 1);
  //       console.log('✅ Cleared changes from dataset');
  //
  //       // Trigger parent refresh to update the UI and re-fetch assignments
  //       console.log('🔄 Triggering parent refresh...');
  //       onSave([]);
  //       console.log('✅ Parent refresh triggered');
  //
  //       // Close the modal after successful update so user sees refreshed data in main table
  //       setTimeout(() => {
  //         onClose();
  //       }, 1000);
  //     } else {
  //       toast({
  //         title: 'Bulk Update Failed',
  //         description: result.message || `Failed to update assignments. Status: ${result.status}`,
  //         variant: 'destructive',
  //       });
  //     }
  //   } catch (error) {
  //     const errorObj = handleError(error);
  //     console.error('Error during bulk update:', errorObj);
  //     toast({
  //       title: 'Error',
  //       description: `Failed to perform bulk update: ${errorObj.message}`,
  //       variant: 'destructive',
  //     });
  //   }
  // };

  // Combined update and create function
  const handleUpdateAndCreate = async () => {
    try {
      setIsUpdatingAndCreating(true);
      setShowTerminalModal(true);

      const currentLines: string[] = [];
      currentLines.push('🚀 Starting combined update and create process...');
      currentLines.push('');
      setTerminalLines([...currentLines]);

      // Step 1: Bulk Update existing assignments
      const updates = dataset.accumulatedEditUpdates;
      const additions = dataset.getAddedRows();

      if (updates.length > 0) {
        currentLines.push('📝 STEP 1: Updating existing assignments...');
        currentLines.push(`   Found ${updates.length} changes to update`);
        setTerminalLines([...currentLines]);

        // Group updates by assignment ID
        const groupedUpdates = updates.reduce(
          (acc, update) => {
            const indexValue: unknown = update.indexValue;
            const indexValueStr =
              typeof indexValue === 'string' || typeof indexValue === 'number'
                ? String(indexValue)
                : '';
            const assignmentId = parseInt(indexValueStr, 10);
            if (!acc[assignmentId]) {
              acc[assignmentId] = { id: assignmentId };
            }

            let backendField = update.field;
            if (update.field === 'assigned_resource_id') {
              backendField = 'resource_id';
            }

            if (
              update.field === 'status' ||
              update.field === 'assignment_type' ||
              update.field === 'communication_ticket' ||
              update.field === 'target_languages' ||
              update.field === 'linked_tickets' ||
              update.field === 'file_id' ||
              update.field === 'order' ||
              update.field === 'present'
            ) {
              return acc;
            }

            const finalValue: unknown = update.finalValue;
            acc[assignmentId][backendField] = finalValue;
            return acc;
          },
          {} as Record<number, Record<string, unknown>>,
        );

        const bulkUpdateData = { assignments: Object.values(groupedUpdates) };

        currentLines.push(`   Updating ${Object.keys(groupedUpdates).length} assignments...`);
        setTerminalLines([...currentLines]);

        const updateResponse = await fetch(buildApiUrl(API_ENDPOINTS.ASSIGNMENTS_BULK_UPDATE), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bulkUpdateData),
        });

        const updateResult = (await updateResponse.json()) as {
          status?: string;
          updated_count?: number;
          updated_assignments?: Assignment[];
          message?: string;
        };

        if (updateResult.status === 'success' || (updateResult.updated_count ?? 0) > 0) {
          currentLines.push(
            `   ✅ Successfully updated ${updateResult.updated_count || 0} assignments`,
          );

          // Update cache
          if (updateResult.updated_assignments && updateResult.updated_assignments.length > 0) {
            const { updateAssignmentInCache } = await import('@/services/assignments.service');
            for (const updatedAssignment of updateResult.updated_assignments) {
              await updateAssignmentInCache(projectIdFromUrl, updatedAssignment);
            }
            currentLines.push(
              `   ✅ Cache updated for ${updateResult.updated_assignments.length} assignments`,
            );
          }
        } else {
          currentLines.push(`   ❌ Update failed: ${updateResult.message}`);
        }

        currentLines.push('');
        setTerminalLines([...currentLines]);
      } else {
        currentLines.push('ℹ️  STEP 1: No existing assignments to update');
        currentLines.push('');
        setTerminalLines([...currentLines]);
      }

      // Step 2: Create new assignments
      if (additions.length > 0) {
        currentLines.push('📝 STEP 2: Creating new assignments...');
        currentLines.push(`   Found ${additions.length} new assignments to create`);
        currentLines.push('');
        setTerminalLines([...currentLines]);

        setIsCreatingAssignments(true);

        const createPayload = additions
          .filter((item) => !item.present)
          .map((addition) => ({
            title: addition.title || 'New Assignment',
            description: addition.description || '',
            assignment_type: addition.assignment_type || 'assignment_translation',
            source_locale: addition.source_locale || null,
            target_locale: addition.target_locale || null,
            target_languages: addition.target_languages || [],
            target_date: addition.target_date || null,
            resource_id: addition.assigned_resource_id || null,
            file_id: addition.file_id || null,
            linked_tickets: addition.linked_tickets || [],
            communication_ticket: addition.communication_ticket || null,
            order: addition.order || 0,
          }));

        const projectId = projectIdFromUrl;
        const response = await fetch(
          buildApiUrl(API_ENDPOINTS.ASSIGNMENTS.replace('{projectId}', projectId)) + '/stream',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ assignments: createPayload }),
          },
        );

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (reader) {
          let createdCount = 0;
          const totalToCreate = createPayload.length;
          let currentBatch = 0;
          let progressLineIndex = -1;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') continue;

                try {
                  const event = JSON.parse(data) as {
                    type?: string;
                    message?: string;
                    ticket_id?: number | string;
                    title?: string;
                    id?: number | string;
                    created_in_batch?: number;
                    created_count?: number;
                  };

                  if (event.type === 'batch_start') {
                    currentBatch++;
                    currentLines.push(``);
                    currentLines.push(`🔄 Processing batch ${currentBatch}...`);
                  } else if (event.type === 'communication_log_creating') {
                    currentLines.push(`   💬 Creating communication log: ${event.message}`);
                  } else if (event.type === 'communication_log_created') {
                    currentLines.push(`   ✓ Communication log created: Ticket #${event.ticket_id}`);
                  } else if (event.type === 'assignment_created') {
                    createdCount++;
                    currentLines.push(
                      `   ✅ Assignment #${createdCount}: ${event.title || `Ticket #${event.id}`}`,
                    );

                    // Update or create progress line
                    if (progressLineIndex === -1) {
                      currentLines.push(``);
                      progressLineIndex = currentLines.length;
                      currentLines.push(`📊 Progress: ${createdCount}/${totalToCreate} completed`);
                    } else {
                      currentLines[progressLineIndex] =
                        `📊 Progress: ${createdCount}/${totalToCreate} completed`;
                    }
                  } else if (event.type === 'batch_complete') {
                    currentLines.push(
                      `✓ Batch ${currentBatch} completed (${event.created_in_batch} assignments created)`,
                    );
                  } else if (event.type === 'error') {
                    currentLines.push(`   ❌ Error: ${event.message}`);
                  } else if (event.type === 'complete') {
                    currentLines.push('');
                    currentLines.push(
                      `✅ All batches completed: ${event.created_count} assignments created successfully`,
                    );
                  }

                  setTerminalLines([...currentLines]);
                } catch (e) {
                  const errorObj = handleError(e);
                  console.error('Error parsing SSE data:', errorObj);
                }
              }
            }
          }
        }

        // Note: We'll let the parent refresh fetch all assignments fresh from the backend
        // This ensures consistency and avoids cache conflicts

        setIsCreatingAssignments(false);
      } else {
        currentLines.push('ℹ️  STEP 2: No new assignments to create');
        currentLines.push('');
        setTerminalLines([...currentLines]);
      }

      // Step 3: Refresh and cleanup
      currentLines.push('');
      currentLines.push('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      currentLines.push('📊 Summary:');
      const updatedCount = updates.length > 0 ? new Set(updates.map((u) => u.indexValue)).size : 0;
      currentLines.push(`   • Updated: ${updatedCount} assignments`);
      currentLines.push(`   • Created: ${additions.length} assignments`);
      currentLines.push('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      currentLines.push('');
      setTerminalLines([...currentLines]);

      // Clear changes from dataset
      dataset.clearChanges();
      setUpdateTrigger((prev) => prev + 1);

      // Trigger parent refresh to reload assignments from cache
      currentLines.push('🔄 Refreshing assignments list...');
      setTerminalLines([...currentLines]);
      setIsRefreshing(true);

      // Clear the assignments cache to force a fresh fetch
      try {
        const { clearProjectAssignmentsCache } = await import('@/services/assignments.service');
        await clearProjectAssignmentsCache(projectIdFromUrl);
        currentLines.push('   ✓ Cache cleared, fetching fresh data...');
        setTerminalLines([...currentLines]);
      } catch (error) {
        const errorObj = handleError(error);
        console.error('Error clearing cache:', errorObj);
      }

      // Trigger parent refresh - this will now fetch fresh data
      onSave([]);

      // Wait for parent to refresh
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setIsRefreshing(false);
      currentLines.push('✓ Assignments list updated');
      currentLines.push('');
      currentLines.push('✅ All operations completed successfully!');
      setTerminalLines([...currentLines]);

      setTimeout(() => {
        setShowTerminalModal(false);
        setTerminalLines([]);
        onClose();
      }, 2000);
    } catch (error) {
      const errorObj = handleError(error);
      console.error('Error during update and create:', errorObj);
      toast({
        title: 'Error',
        description: `Failed to update and create assignments: ${errorObj.message}`,
        variant: 'destructive',
      });
    } finally {
      setIsUpdatingAndCreating(false);
      setIsCreatingAssignments(false);
      setIsRefreshing(false);
    }
  };

  // Revert last change
  const handleRevertChange = () => {
    const reverted = dataset.popChange();
    if (reverted) {
      setUpdateTrigger((prev) => prev + 1);
    }
  };

  // Clear all changes
  const handleClearChanges = () => {
    dataset.clearChanges();
    setUpdateTrigger((prev) => prev + 1);
  };

  // New optimized bulk create function using the bulk_create_assignments endpoint

  // const handleBulkCreateOptimized = async () => {
  //   try {
  //     // Get the formatted additions (new assignments to create)
  //     const formattedAdditions = dataset.formattedExportAdditions;
  //
  //     if (formattedAdditions.length === 0) {
  //       toast({
  //         title: 'No Assignments',
  //         description: 'No assignments to create!',
  //         variant: 'destructive',
  //       });
  //       return;
  //     }
  //
  //     // Transform to API format using workflow structure
  //     const assignments = formattedAdditions.map(
  //       (addition): AssignmentAddition => {
  //         const additionData = addition as Partial<BatchEditAssignmentData>;
  //         return {
  //           title: (additionData.title as string | undefined) ||
  //                 (additionData.description as string | undefined) ||
  //                 `Assignment ${(additionData.order as number | undefined) ?? 0}`,
  //           description: (additionData.description as string | undefined) || '',
  //           assignment_type: (additionData.assignment_type as string | undefined) || 'assignment_translation',
  //           source_locale: (additionData.source_locale as string | null | undefined) || null,
  //           target_locale: (additionData.target_locale as string | null | undefined) || null,
  //           target_languages: (additionData.target_languages as string[] | undefined) || [],
  //           target_date: (additionData.target_date as string | null | undefined) || null,
  //           resource_id: (additionData.assigned_resource_id as number | string | null | undefined) || null,
  //           file_id: (additionData.file_id as number | null | undefined) || null,
  //           linked_tickets: (additionData.linked_tickets as Array<{ id: number; type: string; connection: string }> | undefined) || [],
  //           communication_ticket: (additionData.communication_ticket as { id: number; type: string } | null | undefined) || null,
  //           order: (additionData.order as number | undefined) || 0,
  //         };
  //       },
  //     );
  //
  //     // Get project ID from URL parameters
  //     const projectId = projectIdFromUrl;
  //
  //     // Show terminal modal
  //     setShowTerminalModal(true);
  //     setIsCreatingAssignments(true);
  //
  //     // Initialize terminal
  //     const startLines = [
  //       `🚀 Creating ${assignments.length} assignments...`,
  //       `📊 Progress: 0/${assignments.length} completed`,
  //       '',
  //     ];
  //     setTerminalLines(startLines);
  //
  //     const startTime = Date.now();
  //
  //     // Use streaming endpoint
  //     const endpoint = `${buildApiUrl(API_ENDPOINTS.ASSIGNMENTS.replace('{projectId}', projectId))}/stream`;
  //
  //     const response = await fetch(endpoint, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify({
  //         assignments,
  //       }),
  //     });
  //
  //     if (!response.ok) {
  //       const errorText = await response.text();
  //       console.error(`❌ HTTP error! status: ${response.status}, response: ${errorText}`);
  //       setTerminalLines((prev) => [...prev, '', `❌ Error: ${errorText}`]);
  //       throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
  //     }
  //
  //     const reader = response.body?.getReader();
  //     const decoder = new TextDecoder();
  //     let buffer = '';
  //     const currentLines = [...startLines];
  //     let createdCount = 0;
  //     let failedCount = 0;
  //     const totalAssignments = assignments.length;
  //     const progressLineIndex = 1; // Index of the progress counter line
  //
  //     const updateProgressCounter = () => {
  //       currentLines[progressLineIndex] =
  //         `📊 Progress: ${createdCount}/${totalAssignments} completed`;
  //     };
  //
  //     if (reader) {
  //       while (true) {
  //         const { done, value } = await reader.read();
  //
  //         if (done) {
  //           break;
  //         }
  //
  //         // Decode the chunk
  //         buffer += decoder.decode(value, { stream: true });
  //
  //         // Process complete SSE messages
  //         const lines = buffer.split('\n');
  //         buffer = lines.pop() || '';
  //
  //         for (const line of lines) {
  //           if (line.startsWith('data: ')) {
  //             const data = JSON.parse(line.substring(6)) as {
  //               type?: string;
  //               current?: number;
  //               total?: number;
  //               title?: string;
  //               message?: string;
  //               error?: string;
  //               ticket_id?: number | string;
  //               batch_id?: number | string;
  //               status?: string;
  //               created_in_batch?: number;
  //               result?: {
  //                 batches_created?: number;
  //                 communications_created?: number;
  //               };
  //             };
  //
  //             if (data.type === 'progress' || data.type === 'assignment_progress') {
  //               currentLines.push(
  //                 `📝 ${data.current}/${data.total}: ${data.title || data.message || '...'}`,
  //               );
  //               setTerminalLines([...currentLines]);
  //             } else if (data.type === 'success' || data.type === 'assignment_created') {
  //               currentLines.push(`✅ ${data.title || data.message || 'Assignment created'}`);
  //               createdCount++;
  //               updateProgressCounter();
  //               setTerminalLines([...currentLines]);
  //             } else if (data.type === 'error' || data.type === 'assignment_error') {
  //               currentLines.push(
  //                 `❌ ${data.title || data.message || 'Assignment'}: ${data.error || 'Unknown error'}`,
  //               );
  //               failedCount++;
  //               updateProgressCounter();
  //               setTerminalLines([...currentLines]);
  //             } else if (data.type === 'creating_communication') {
  //               currentLines.push(
  //                 `💬 Creating communication log: ${data.message || data.title || '...'}`,
  //               );
  //               setTerminalLines([...currentLines]);
  //             } else if (data.type === 'communication_created') {
  //               currentLines.push(`✓ Communication log created: Ticket #${data.ticket_id || '?'}`);
  //               setTerminalLines([...currentLines]);
  //             } else if (data.type === 'batch_zendesk_progress') {
  //               if (data.status === 'completed') {
  //                 currentLines.push(`✓ Batch ${data.batch_id}: ${data.message}`);
  //                 setTerminalLines([...currentLines]);
  //               } else if (data.status === 'processing') {
  //                 currentLines.push(`⚙️  Batch ${data.batch_id}: ${data.message}`);
  //                 setTerminalLines([...currentLines]);
  //               }
  //             } else if (data.type === 'batch_complete') {
  //               currentLines.push(
  //                 `✓ Batch ${data.batch_id} complete: ${data.created_in_batch} created`,
  //               );
  //               setTerminalLines([...currentLines]);
  //             } else if (data.type === 'fetching_assignments') {
  //               currentLines.push(`📥 ${data.message}`);
  //               setTerminalLines([...currentLines]);
  //             } else if (data.type === 'updating_project') {
  //               currentLines.push(`🔄 ${data.message}`);
  //               setTerminalLines([...currentLines]);
  //             } else if (data.type === 'project_updated') {
  //               currentLines.push(`✓ ${data.message}`);
  //               setTerminalLines([...currentLines]);
  //             } else if (data.type === 'complete') {
  //               const duration = Date.now() - startTime;
  //               const successRate =
  //                 totalAssignments > 0 ? Math.round((createdCount / totalAssignments) * 100) : 0;
  //
  //               currentLines.push('');
  //               currentLines.push('═'.repeat(60));
  //               currentLines.push(`🎉 Assignment Creation Complete`);
  //               currentLines.push('');
  //               currentLines.push(
  //                 `✅ Created: ${createdCount}/${totalAssignments} (${successRate}%)`,
  //               );
  //               if (failedCount > 0) {
  //                 currentLines.push(`❌ Failed:  ${failedCount}`);
  //               }
  //               currentLines.push(`⏱️  Duration: ${duration}ms`);
  //               if (data.result?.batches_created) {
  //                 currentLines.push(`📦 Batches: ${data.result.batches_created}`);
  //               }
  //               if (data.result?.communications_created) {
  //                 currentLines.push(`💬 Communication logs: ${data.result.communications_created}`);
  //               }
  //               currentLines.push('═'.repeat(60));
  //               currentLines.push('');
  //               setTerminalLines([...currentLines]);
  //
  //               // Clear the added rows
  //               dataset.clearChanges();
  //               setUpdateTrigger((prev) => prev + 1);
  //
  //               // Refresh data with indicator
  //               setTimeout(async () => {
  //                 currentLines.push('');
  //                 currentLines.push('📥 Fetching updated assignments list...');
  //                 setTerminalLines([...currentLines]);
  //                 setIsRefreshing(true);
  //                 setIsCreatingAssignments(false);
  //
  //                 // Trigger parent component refresh and wait a bit for it to complete
  //                 onSave([]);
  //
  //                 // Wait for parent to reload
  //                 await new Promise((resolve) => setTimeout(resolve, 1500));
  //
  //                 currentLines.push('✓ Assignments list updated');
  //                 setTerminalLines([...currentLines]);
  //
  //                 setTimeout(() => {
  //                   setIsRefreshing(false);
  //                   currentLines.push('');
  //                   currentLines.push('✨ All done! Closing...');
  //                   setTerminalLines([...currentLines]);
  //
  //                   // Close terminal and batch edit modal
  //                   setTimeout(() => {
  //                     setShowTerminalModal(false);
  //                     onClose(); // Close the batch edit modal to return to project
  //                   }, 800);
  //                 }, 500);
  //               }, 1000);
  //             }
  //           }
  //         }
  //       }
  //     }
  //   } catch (error) {
  //     const errorObj = handleError(error);
  //     console.error('Error creating assignments:', errorObj);
  //     setTerminalLines((prev) => [
  //       ...prev,
  //       '',
  //       `❌ Creation Error: ${errorObj.message}`,
  //       '',
  //       'Press any key to close...',
  //     ]);
  //     setIsCreatingAssignments(false);
  //
  //     toast({
  //       title: 'Creation Error',
  //       description: `Error creating assignments: ${errorObj.message}`,
  //       variant: 'destructive',
  //     });
  //   }
  // };

  // Call backend workflow definition endpoint

  // const handleGetWorkflowDefinition = async () => {
  //   try {
  //     // Get project data to access files_to_translate array
  //     const projectId = projectIdFromUrl;
  //     const projectsCache = data.projectsCache?.projects || [];
  //     const project = projectsCache.find((p) => p.id === projectId);
  //
  //     if (!project) {
  //       console.error('❌ Project not found in cache');
  //       toastError({
  //         title: 'Error',
  //         description: 'Project not found. Please refresh the page.',
  //       });
  //       return;
  //     }
  //
  //     // Get project parameters
  //     const projectParams = project.parameters || {};
  //     const filesToTranslate = projectParams.files_to_translate || [];
  //     const targetLanguages = project.translate || [];
  //
  //     console.log('🔍 Project Parameters:', {
  //       projectId,
  //       projectName: project.name,
  //       filesToTranslate: filesToTranslate.length,
  //       targetLanguages: targetLanguages.length,
  //       fullParameters: projectParams,
  //     });
  //
  //     // Prepare workflow definition request
  //     const workflowRequest = {
  //       project_id: parseInt(projectId),
  //       files: filesToTranslate.map((file: FileToTranslate) => ({
  //         id: file.id,
  //         file_name: file.file_name,
  //         source_language: file.source_language,
  //         word_count: file.word_count,
  //       })),
  //       target_languages: targetLanguages,
  //       methodology: projectParams.translation_methodology || 'forward',
  //       therapeutic_area: projectParams.therapeutic_area || 'unspecified',
  //     };
  //
  //     console.log('📤 Workflow Definition Request:', workflowRequest);
  //
  //     const response = await fetch(buildApiUrl(API_ENDPOINTS.GET_WORKFLOW_DEF), {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify(workflowRequest),
  //     });
  //
  //     if (!response.ok) {
  //       const errorText = await response.text();
  //       console.error('❌ Workflow Definition API Error:', {
  //         status: response.status,
  //         statusText: response.statusText,
  //         error: errorText,
  //       });
  //       throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
  //     }
  //
  //     const result = (await response.json()) as {
  //       success?: boolean;
  //       workflow_definition?: unknown;
  //       assignments?: unknown[];
  //     };
  //
  //     console.log('✅ Workflow Definition Response:', {
  //       success: result.success,
  //       workflow_definition: result.workflow_definition,
  //       assignments: result.assignments,
  //       total_assignments: result.assignments?.length || 0,
  //       full_response: result,
  //     });
  //
  //     toastSuccess({
  //       title: 'Workflow Definition Retrieved',
  //       description: `Found ${result.assignments?.length || 0} assignments. Check console for details.`,
  //     });
  //   } catch (error) {
  //     const errorObj = handleError(error);
  //     console.error('❌ Error getting workflow definition:', errorObj);
  //     toastError({
  //       title: 'Error',
  //       description: `Failed to get workflow definition: ${errorObj.message}`,
  //     });
  //   }
  // };

  const createWorkflowAssignments = async (methodology: string, description: string) => {
    try {
      // Get project data to access files_to_translate array
      const projectId = projectIdFromUrl;
      const projectsCache = data.projectsCache?.projects || [];
      const project = projectsCache.find((p) => p.id === projectId);

      if (!project) {
        console.error('❌ Project not found in cache');
        toastError({
          title: 'Error',
          description: 'Project not found. Please refresh the page.',
        });
        return;
      }

      // Get selected file objects from project parameters
      const selectedFileObjects = selectedFiles
        .map((fileId) => {
          // Find the file in the project's files_to_translate array from parameters
          const filesToTranslate = project?.parameters?.files_to_translate || [];
          const fileObject = filesToTranslate.find((file: FileToTranslate) => file.id === fileId);

          if (fileObject) {
            // Use the actual file object from parameters
            // Convert source_language from code to Zendesk ID using nLocales
            const sourceLanguageCode = fileObject.source_language || 'en-us';
            const sourceLanguageId =
              nLocales.find((locale): locale is Locale => {
                if (typeof locale !== 'object' || locale === null) return false;
                const localeObj = locale as unknown as Record<string, unknown>;
                const code = 'code' in localeObj ? localeObj.code : undefined;
                const value = 'value' in localeObj ? localeObj.value : undefined;
                return code === sourceLanguageCode || value === sourceLanguageCode;
              })?.id || sourceLanguageCode;

            return {
              id: fileObject.id,
              file_name: fileObject.file_name,
              source_language: sourceLanguageId,
            };
          }

          return null;
        })
        .filter(Boolean);

      if (selectedFileObjects.length === 0) {
        toastError({
          title: 'No Files Selected',
          description: 'Please select files from the project parameters.',
        });
        return;
      }

      const targetLanguageIds = selectedLanguages.map((langCode) => {
        const locale = nLocales.find((l) => l.code === langCode || l.value === langCode);
        return locale?.id || langCode;
      });

      // Prepare workflow definition request using the new API structure
      const workflowRequest = {
        files: selectedFileObjects
          .filter((file): file is NonNullable<typeof file> => file !== null)
          .map((file) => ({
            file_name: file.file_name,
            file_id: file.id,
            source_locale: file.source_language,
            target_locales: targetLanguageIds,
            methodology: methodology,
          })),
        start_order: 1,
      };

      console.log('📤 Workflow Definition Request:', workflowRequest);

      // Call the new workflow definition API endpoint
      const response = await fetch(buildApiUrl('/hermes-api/v1/workflows/define-by-params'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(workflowRequest),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Workflow Definition API Error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
        });
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      const result = (await response.json()) as {
        assignments?: Array<{
          order: number;
          assignment_type: string;
          source_locale: string | number;
          target_locale: string | number;
          title: string;
          description?: string;
          file_id?: number | null;
          communication_ticket?: { id: number; type: string } | null;
          linked_tickets?: Array<{ id: number; type: string; connection?: string }>;
          target_languages?: string[];
        }>;
        total_assignments?: number;
        messages?: unknown;
      };

      console.log('✅ Workflow Definition Response:', {
        success: true,
        sampleAssignment: result.assignments?.[0],
        total_assignments: result.total_assignments,
        messages: result.messages,
        methodology: methodology,
        description: description,
      });

      // Calculate offset based on total records (existing + already added) to ensure unique IDs
      const existingAssignments = dataset.resultingDataset.filter(
        (item: BatchEditAssignmentData) => item.present,
      );
      const alreadyAddedAssignments = dataset.resultingDataset.filter(
        (item: BatchEditAssignmentData) => !item.present,
      );
      const totalExistingRecords = existingAssignments.length + alreadyAddedAssignments.length;
      const idOffset = totalExistingRecords;

      console.log('🔢 ID Offset Calculation:', {
        existingAssignments: existingAssignments.length,
        alreadyAddedAssignments: alreadyAddedAssignments.length,
        totalExistingRecords,
        idOffset,
      });

      // Transform workflow assignments to unified backend format
      interface WorkflowAssignmentResponse {
        order: number;
        assignment_type: string;
        source_locale: string | number;
        target_locale: string | number;
        title: string;
        description?: string;
        file_id?: number | null;
        communication_ticket?: { id: number; type: string } | null;
        linked_tickets?: Array<{ id: number; type: string; connection?: string }>;
        target_languages?: string[];
      }
      const workflowAssignments: BatchEditAssignmentData[] = (
        result.assignments as WorkflowAssignmentResponse[]
      ).map((assignment) => {
        console.log('🔄 Processing workflow assignment:', {
          order: assignment.order,
          assignmentType: assignment.assignment_type,
          sourceLocale: assignment.source_locale,
          targetLocale: assignment.target_locale,
          title: assignment.title,
        });

        const sourceLocaleCode =
          typeof assignment.source_locale === 'number'
            ? (() => {
                const locale = nLocales.find(
                  (l) => l.id != null && String(l.id) === String(assignment.source_locale),
                );
                const code = locale?.code ?? locale?.value;
                return code || String(assignment.source_locale);
              })()
            : String(assignment.source_locale);

        const targetLocaleCode =
          typeof assignment.target_locale === 'number'
            ? (() => {
                const locale = nLocales.find(
                  (l) => l.id != null && String(l.id) === String(assignment.target_locale),
                );
                const code = locale?.code ?? locale?.value;
                return code || String(assignment.target_locale);
              })()
            : String(assignment.target_locale);

        // Shift communication ticket, linked ticket IDs, and order to avoid conflicts with existing records
        const shiftedCommunicationTicket = assignment.communication_ticket
          ? {
              ...assignment.communication_ticket,
              id: assignment.communication_ticket.id + idOffset,
            }
          : null;

        const shiftedLinkedTickets: Array<{ id: number; type: string; connection: string }> =
          assignment.linked_tickets?.map((ticket: LinkedTicket) => ({
            id: ticket.id + idOffset,
            type: ticket.type,
            connection: ticket.connection || 'primary',
          })) || [];

        // Use backend structure with shifted IDs including order
        return {
          id: null, // New assignment
          assigned_resource_id: null,
          assignment_type: assignment.assignment_type,
          source_locale: sourceLocaleCode,
          target_locale: targetLocaleCode,
          target_date: null,
          present: false, // New assignment
          // Backend workflow structure with shifted IDs
          order: assignment.order + idOffset, // Shift order by same number
          communication_ticket: shiftedCommunicationTicket,
          linked_tickets: shiftedLinkedTickets,
          file_id: assignment.file_id ?? null,
          title: assignment.title,
          description: assignment.description || '',
          target_languages: assignment.target_languages || [],
        };
      });

      // Add workflow assignments to the dataset
      dataset.pushAddedRows(workflowAssignments);

      // Trigger re-render to show new rows
      setUpdateTrigger((prev) => prev + 1);

      toastSuccess({
        title: 'Workflow Generated Successfully',
        description: `${description} - Added ${result.total_assignments} assignments to the table`,
      });

      console.log('✅ Added workflow assignments to batch table:', {
        count: workflowAssignments.length,
        assignments: workflowAssignments,
      });
    } catch (error) {
      const errorObj = handleError(error);
      console.error('❌ Error creating workflow assignments:', errorObj);
      toastError({
        title: 'Error',
        description: `Failed to create workflow assignments: ${errorObj.message}`,
      });
    }
  };

  return (
    <>
      <DialogRoot open={true} onOpenChange={(open) => !open && onClose()}>
        <DialogContent fullscreen={true} disableScrollArea={true} size='none' noPadding>
          <Card isPanel>
            {/* Header */}
            <BatchEditAssignmentsHeader
              isCreatingAssignments={isCreatingAssignments}
              isRefreshing={isRefreshing}
              isUpdatingAndCreating={isUpdatingAndCreating}
              onClose={onClose}
              onRevertChange={handleRevertChange}
              onClearChanges={handleClearChanges}
              onUpdateAndCreate={() => {
                void handleUpdateAndCreate();
              }}
            />

            <DialogBody
              disableScrollArea={true}
              style={{
                flex: 1,
                flexDirection: 'column',
                marginBottom: 'calc(var(--dialog-content-padding) * -1)',
              }}
            >
              <VisuallyHidden>
                <DialogTitle>Batch edit assignments</DialogTitle>
              </VisuallyHidden>
              {/* Main Content - Two Columns */}
              <Grid
                style={{
                  overflow: 'hidden',
                  gridTemplateColumns: '1fr minmax(300px, 500px)',
                  height: '100%',
                }}
              >
                {/* Left Column - Table and Row Properties */}
                <Card
                  isPanel
                  size='medium'
                  divider='right'
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                  }}
                >
                  {/* Table Section */}
                  {/*<div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>*/}
                  <BatchEditAssignmentsTable
                    batchData={batchData}
                    assignments={assignments}
                    changedCells={changedCells}
                    accumulatedEdits={accumulatedEdits}
                    onRowClick={handleRowClick}
                    getFileInfo={getFileInfoForAssignment}
                    getFileName={getFileName}
                    projectId={projectIdFromUrl}
                    users={users.map((u) => ({
                      id: typeof u.id === 'number' ? u.id : parseInt(String(u.id)),
                      name: u.name,
                      email: u.email,
                      photo_url: u.photo_url,
                    }))}
                    formatAuxLinkorder={formatAuxLinkorder}
                    loading={isLoadingAssignments}
                    hasNextPage={hasNextPage}
                    isLoadingMore={isLoadingMore}
                    onLoadMore={() => {
                      void handleLoadMore();
                    }}
                    loadedCount={assignments.length}
                    pageSize={pageSize}
                    selectedRowIndex={selectedRowIndex}
                  />
                  {/*</div>*/}

                  {/* Row Properties Section */}
                  <div
                    style={{
                      // minHeight: '200px',
                      marginTop: 'var(--space-4)',
                    }}
                  >
                    <RowPropertiesCard
                      selectedRowIndex={selectedRowIndex}
                      editableRowData={editableRowData}
                      onDataChange={(field, value) => {
                        const newData = { [field]: value } as Partial<BatchEditAssignmentData>;
                        setEditableRowData((prev) => (prev ? { ...prev, ...newData } : null));
                        handleAutoUpdate(newData);
                      }}
                      users={users.map((u) => ({
                        id: typeof u.id === 'number' ? u.id : parseInt(String(u.id)),
                        name: u.name,
                      }))}
                      sourceLocaleOptions={sourceLocaleOptions}
                      targetLocaleOptions={targetLocaleOptions}
                    />
                  </div>
                </Card>

                {/* Right Column - Scope Panel */}
                <ScrollArea>
                  <Card
                    size='xsmall'
                    isPanel
                    variant='soft'
                    color='secondary'
                    style={{ gap: 'var(--space-0)' }}
                  >
                    {/* Scope Configuration Panel */}
                    <ScopeConfigCard
                      collapsed={scopeConfigCollapsed}
                      onToggle={() => setScopeConfigCollapsed(!scopeConfigCollapsed)}
                      selectedLanguages={selectedLanguages}
                      onLanguagesChange={setSelectedLanguages}
                      selectedFiles={selectedFiles}
                      onFilesChange={setSelectedFiles}
                      languageOptions={languageOptions}
                      fileOptions={fileOptions}
                      loadingLocales={nLocales.length === 0}
                    />

                    {/* Edit Card */}
                    <EditCard
                      activeTab={activeTab}
                      onTabChange={setActiveTab}
                      onCreateWorkflow={createWorkflowAssignments}
                      aiChatContext={aiChatContext}
                      onSendMessage={handleAISendMessage}
                      onAdditionRequest={handleAIAdditionRequest}
                      onUpdateRequest={handleAIUpdateRequest}
                    />
                  </Card>
                </ScrollArea>
              </Grid>
            </DialogBody>
          </Card>
        </DialogContent>
      </DialogRoot>

      {/* Terminal Modal */}
      <BatchEditProgressModal
        isOpen={showTerminalModal}
        onClose={() => {
          setShowTerminalModal(false);
          setTerminalLines([]);
        }}
        terminalLines={terminalLines}
        isCreatingAssignments={isCreatingAssignments}
        isRefreshing={isRefreshing}
      />
    </>
  );
};
