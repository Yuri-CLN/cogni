'use client';

import React, { useEffect, useState } from 'react';
import Terminal, { ColorMode, TerminalInput, TerminalOutput } from 'react-terminal-ui';
import {
  DialogBody,
  DialogContent,
  DialogRoot,
  DialogTitle,
  VisuallyHidden,
} from '@/components/ui';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function getString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value);
  }
  return '';
}

function getNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

type AssignmentTypeLike = string | { value?: unknown } | null | undefined;

type WorkflowAssignment = {
  assignment_type?: AssignmentTypeLike;
  order?: number;
  file_id?: number;
  source_locale?: string | { code?: unknown } | null;
  target_locale?: string | { code?: unknown } | null;
};

type ProjectFileLike = {
  id: number;
  file_name: string;
};

function getAssignmentType(assignment: WorkflowAssignment): string {
  const t = assignment.assignment_type;
  if (typeof t === 'string') return t;
  if (t && typeof t === 'object' && 'value' in t) {
    const v = (t as { value?: unknown }).value;
    const s = getString(v);
    if (s) return s;
  }
  return 'unknown';
}

interface WorkflowSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignments: WorkflowAssignment[];
  totalAssignments: number;
  totalFiles: number;
  messages: unknown[];
  projectId: string;
  projectFiles?: ProjectFileLike[];
  onBatchAssignmentsCreated?: () => void;
}

export const WorkflowSetupModal: React.FC<WorkflowSetupModalProps> = ({
  isOpen,
  onClose,
  assignments,
  totalAssignments,
  totalFiles,
  messages,
  projectId,
  projectFiles = [],
  onBatchAssignmentsCreated,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [creationComplete, setCreationComplete] = useState(false);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [_createdCount, setCreatedCount] = useState(0);
  const [_failedCount, setFailedCount] = useState(0);
  const [waitingForInput, setWaitingForInput] = useState(false);

  // Initialize terminal lines when modal opens
  useEffect(() => {
    if (isOpen && !isCreating && !waitingForInput) {
      const lines = [
        `📊 Processing ${totalFiles} file(s) - ${totalAssignments} assignments to create`,
        '',
      ];

      // Count assignments by type
      const assignmentCounts: Record<string, number> = {};
      assignments.forEach((assignment) => {
        const type = getAssignmentType(assignment);
        assignmentCounts[type] = (assignmentCounts[type] || 0) + 1;
      });

      // Display counts (condensed)
      Object.entries(assignmentCounts).forEach(([type, count]) => {
        const typeLabel = type
          .replace(/assignment_/g, '')
          .replace(/_/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase());
        lines.push(`${getTypeIcon(type)} ${typeLabel.padEnd(30)} ${count.toString().padStart(3)}`);
      });

      lines.push('');
      lines.push('Proceed with assignment creation? [Y/n]');

      setTerminalLines(lines);
      setCreatedCount(0);
      setFailedCount(0);
      setCreationComplete(false);
      setWaitingForInput(true);
    }
  }, [isOpen, assignments, totalAssignments, totalFiles, messages, isCreating, waitingForInput]);

  // Handle dialog close with validation
  const handleDialogClose = (open: boolean) => {
    if (!open) {
      // Prevent closing during creation process
      if (isCreating) {
        console.log('⚠️ Cannot close dialog while creating assignments');
        return;
      }
      // Allow closing if creation is complete or user cancels
      onClose();
    }
  };

  // Handle terminal input
  const handleTerminalInput = (input: string) => {
    if (creationComplete) {
      // After creation is complete, any key closes the modal
      onClose();
      return;
    }

    const answer = input.trim().toLowerCase();

    if (answer === 'y' || answer === '' || answer === 'yes') {
      // User confirmed, start creation
      startAssignmentCreation();
    } else if (answer === 'n' || answer === 'no') {
      // User cancelled
      onClose();
    }
  };

  // Start assignment creation with streaming
  const startAssignmentCreation = async () => {
    setIsCreating(true);
    setCreationComplete(false);
    setWaitingForInput(false);

    // Add creation start message (condensed)
    const startLines = [...terminalLines, '🚀 Starting assignment creation...', ''];
    setTerminalLines(startLines);

    try {
      const { API_CONFIG } = await import('@/config/api');
      const { API_ENDPOINTS } = await import('@/config/api');

      // Prepare batch creation payload - send assignments array directly
      const batchPayload = {
        assignments: assignments,
      };

      console.log(
        '🔧 STREAM CREATE: Calling projects/{projectId}/assignments/stream endpoint with',
        assignments.length,
        'assignments',
      );

      // Use EventSource for SSE streaming
      const endpoint = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ASSIGNMENTS.replace('{projectId}', projectId)}/stream`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(batchPayload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      const currentLines = [...startLines];

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            console.log('✅ STREAM: Complete');
            break;
          }

          // Decode the chunk
          buffer += decoder.decode(value, { stream: true });

          // Process complete SSE messages
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete line in buffer

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const parsed: unknown = JSON.parse(line.substring(6));
              console.log('📡 STREAM: Received data:', parsed);
              if (!isRecord(parsed)) continue;

              // Update terminal based on progress type (condensed)
              const type = getString(parsed.type);

              if (type === 'progress' || type === 'assignment_progress') {
                currentLines.push(
                  `📝 ${getNumber(parsed.current)}/${getNumber(parsed.total)}: ${
                    getString(parsed.title) || getString(parsed.message) || '...'
                  }`,
                );
                setTerminalLines([...currentLines]);
              } else if (type === 'success' || type === 'assignment_created') {
                currentLines.push(
                  `✅ ${getString(parsed.title) || getString(parsed.message) || 'Assignment'}`,
                );
                setCreatedCount((prev) => prev + 1);
                setTerminalLines([...currentLines]);
              } else if (type === 'error' || type === 'assignment_error') {
                currentLines.push(
                  `❌ ${getString(parsed.title) || getString(parsed.message) || 'Assignment'}: ${
                    getString(parsed.error) || 'Unknown error'
                  }`,
                );
                setFailedCount((prev) => prev + 1);
                setTerminalLines([...currentLines]);
              } else if (type === 'batch_zendesk_progress') {
                // Show batch progress
                if (getString(parsed.status) === 'completed') {
                  currentLines.push(
                    `✓ Batch ${getString(parsed.batch_id)}: ${getString(parsed.message)}`,
                  );
                  setTerminalLines([...currentLines]);
                }
              } else if (type === 'batch_complete') {
                currentLines.push(
                  `✓ Batch ${getString(parsed.batch_id)} complete: ${getNumber(parsed.created_in_batch)} created`,
                );
                setTerminalLines([...currentLines]);
              } else if (type === 'fetching_assignments') {
                currentLines.push(`📥 ${getString(parsed.message)}`);
                setTerminalLines([...currentLines]);
              } else if (type === 'updating_project') {
                currentLines.push(`🔄 ${getString(parsed.message)}`);
                setTerminalLines([...currentLines]);
              } else if (type === 'project_updated') {
                currentLines.push(`✓ ${getString(parsed.message)}`);
                setTerminalLines([...currentLines]);
              } else if (type === 'complete') {
                const result = isRecord(parsed.result) ? parsed.result : null;
                const createdCount = getNumber(result?.created_count ?? parsed.created ?? 0);
                const failedCount = getNumber(result?.failed_count ?? parsed.failed ?? 0);

                currentLines.push('');
                currentLines.push(`🎉 Complete: ${createdCount} created, ${failedCount} failed`);
                currentLines.push('');
                currentLines.push('Created assignments:');
                currentLines.push('');

                // Sort assignments by order and display summary
                const sortedAssignments = [...assignments].sort((a, b) => {
                  const orderA = a.order || 0;
                  const orderB = b.order || 0;
                  return orderA - orderB;
                });

                sortedAssignments.forEach((assignment, index) => {
                  // Find file name from project files
                  const file = projectFiles.find((f) => f.id === assignment.file_id);
                  const fileName =
                    file?.file_name ||
                    (assignment.file_id ? `File ${assignment.file_id}` : 'Unknown file');
                  const sourceLocale =
                    typeof assignment.source_locale === 'string'
                      ? assignment.source_locale
                      : assignment.source_locale && typeof assignment.source_locale === 'object'
                        ? getString((assignment.source_locale as { code?: unknown }).code)
                        : '';
                  const targetLocale =
                    typeof assignment.target_locale === 'string'
                      ? assignment.target_locale
                      : assignment.target_locale && typeof assignment.target_locale === 'object'
                        ? getString((assignment.target_locale as { code?: unknown }).code)
                        : '';
                  const assignmentType = getAssignmentType(assignment);
                  const typeLabel = assignmentType.replace(/assignment_/g, '').replace(/_/g, ' ');

                  // Build locale string only if locales are present
                  let localeString = '';
                  if (sourceLocale && targetLocale) {
                    localeString = `${sourceLocale} → ${typeLabel} → ${targetLocale}`;
                  } else if (sourceLocale) {
                    localeString = `${sourceLocale} → ${typeLabel}`;
                  } else if (targetLocale) {
                    localeString = `${typeLabel} → ${targetLocale}`;
                  } else {
                    localeString = typeLabel;
                  }

                  currentLines.push(`${index + 1}. ${fileName}: ${localeString}`);
                });

                currentLines.push('');
                currentLines.push('Press any key to close...');

                setCreatedCount(createdCount);
                setFailedCount(failedCount);
                setTerminalLines([...currentLines]);
                setCreationComplete(true);
                setWaitingForInput(true); // Wait for user to press any key to close

                // Trigger the callback to refresh assignments table
                if (onBatchAssignmentsCreated) {
                  console.log(
                    '🔄 WORKFLOW MODAL: Triggering onBatchAssignmentsCreated callback to refresh assignments',
                  );
                  onBatchAssignmentsCreated();
                }
              }
            }
          }
        }
      }
    } catch (error: unknown) {
      console.error('❌ STREAM CREATE: Error:', error);

      const message = error instanceof Error ? error.message : String(error);
      const errorLines = [...terminalLines, `❌ Error: ${message || 'Unknown error'}`];

      setTerminalLines(errorLines);
      setFailedCount(totalAssignments);
    } finally {
      setIsCreating(false);
    }
  };

  // Convert terminal lines to TerminalOutput components
  const terminalChildren = [
    ...terminalLines.map((line, index) => (
      <TerminalOutput key={`line-${index}`}>{line}</TerminalOutput>
    )),
    waitingForInput && <TerminalInput key='input' />,
  ].filter(Boolean);

  return (
    <DialogRoot open={isOpen} onOpenChange={handleDialogClose}>
      <DialogContent
        size='large'
        style={{
          maxWidth: '900px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
        }}
        onPointerDownOutside={(e) => {
          // Prevent closing during creation
          if (isCreating) {
            e.preventDefault();
          }
        }}
        onEscapeKeyDown={(e) => {
          // Prevent closing during creation
          if (isCreating) {
            e.preventDefault();
          }
        }}
      >
        <DialogBody disableScrollArea={true} style={{ padding: 0 }}>
          <VisuallyHidden>
            <DialogTitle>Automatic workflow setup</DialogTitle>
          </VisuallyHidden>
          <Terminal
            name='Workflow Setup'
            colorMode={ColorMode.Dark}
            redBtnCallback={() => {
              if (!isCreating) {
                handleDialogClose(false);
              }
            }}
            onInput={(input: string) => handleTerminalInput(input)}
          >
            {terminalChildren}
          </Terminal>
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  );
};

// Helper function to get icons for assignment types
function getTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    assignment_document_parsing: '📄',
    assignment_translation: '🌐',
    assignment_translation_review: '✓',
    assignment_translation_reconciliation: '🔀',
    assignment_data_etl: '⚙️',
    assignment_backward_resolution: '↩️',
    assignment_backward_translation: '↪️',
    assignment_backward_review: '✓↪️',
  };
  return icons[type] || '📝';
}
