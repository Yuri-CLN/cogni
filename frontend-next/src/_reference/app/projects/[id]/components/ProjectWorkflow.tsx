'use client';

import {
  IconGitBranch,
  IconLayersLinked,
  IconLayoutGrid,
  IconPlus,
  IconSettings,
  IconSitemap,
  IconTable,
} from '@tabler/icons-react';
import React, { useCallback, useState } from 'react';
import { ProjectWorkflowCards } from './ProjectWorkflowCards';
import { ProjectWorkflowDiagram } from './ProjectWorkflowDiagram';
import { ProjectWorkflowTable } from './ProjectWorkflowTable';
import { AssignmentDetailsModal } from '@/components/Features';
import {
  Button,
  Card,
  EmptyContent,
  Flex,
  SegmentedControl,
  Tooltip,
  WorkflowSetupModal,
} from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { useAccess } from '@/hooks';
import { ACCESS_KEYS } from '@/permissions';
import type { Assignment, GroupedCommunications } from '@/types/AppData';

interface ProjectWorkflowProps {
  assignments: Assignment[];
  communications: GroupedCommunications | null;
  workflowView: 'table' | 'diagram' | 'cards';
  onWorkflowViewChange: (view: 'table' | 'diagram' | 'cards') => void;
  onCreateAssignment: () => void;
  onBatchMode: () => void;
  onHeaderClick: () => void;
  projectId: string;
  isCreatingAssignment?: boolean;
  onAssignmentUpdate?: (updatedAssignment: Assignment) => void;
}

export const ProjectWorkflow: React.FC<ProjectWorkflowProps> = ({
  assignments: assignmentsProp,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  communications: _communications,
  workflowView,
  onWorkflowViewChange,
  onCreateAssignment,
  onBatchMode,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onHeaderClick: _onHeaderClick,
  projectId,
  isCreatingAssignment = false,
  onAssignmentUpdate,
}) => {
  const { nLocales, data, getProjectByIdSmart } = useAppData();
  const { canManage } = useAccess(ACCESS_KEYS.TASKS);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [isSettingUpProject, setIsSettingUpProject] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);

  // Use assignments prop directly - no need for additional fetching
  const assignments = assignmentsProp || [];

  interface WorkflowData {
    assignments?: Assignment[];
    total_assignments?: number;
    total_files?: number;
    messages?: Array<{ id?: string; code?: string; value?: string; label?: string }>;
  }
  const [workflowData, setWorkflowData] = useState<WorkflowData | null>(null);

  // Handle assignment click
  const handleAssignmentClick = useCallback((assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setShowAssignmentModal(true);
  }, []);

  // Handle Setup Project button click
  const handleSetupProject = async () => {
    setIsSettingUpProject(true);
    try {
      // Ensure we have full project data (including parameters) before setup.
      // Projects cache list responses can omit `parameters`, so rely on smart fetch.
      const project = await getProjectByIdSmart(projectId);

      if (
        !project?.parameters?.files_to_translate ||
        project.parameters.files_to_translate.length === 0
      ) {
        console.log('❌ No files_to_translate found in project parameters');
        setIsSettingUpProject(false);
        return;
      }

      // Prepare files array for the API request
      interface FileToTranslate {
        file_name: string;
        id: number;
        source_language: string;
        target_languages?: string[];
        methodology?: string;
      }
      const files = (project.parameters.files_to_translate as FileToTranslate[]).map(
        (file: FileToTranslate) => ({
          file_name: file.file_name,
          file_id: file.id,
          source_locale: file.source_language,
          target_locales: file.target_languages || [],
          methodology: file.methodology || 'forward_translation',
        }),
      );

      const payload = {
        files: files,
        start_order: 2,
      };

      console.log('🔧 SETUP PROJECT: Calling /define-by-params with payload:', payload);

      // Call the workflow endpoint
      const { API_ENDPOINTS } = await import('@/config/api');
      const { api } = await import('@/lib/api');

      const response = await api.post(API_ENDPOINTS.WORKFLOWS + '/define-by-params', payload);

      console.log('✅ SETUP PROJECT: Response from /define-by-params:', response);

      // Store workflow data and show modal
      if (response.success && response.data) {
        setWorkflowData(response.data);
        setShowWorkflowModal(true);
      }
    } catch (error) {
      console.error('❌ SETUP PROJECT: Error calling /define-by-params:', error);
    } finally {
      setIsSettingUpProject(false);
    }
  };

  return (
    <Flex direction='column' flexGrow='1'>
      {/* Header with View Toggle Buttons and Create Assignment Button */}
      <Flex justify='between' mb='2' align='center'>
        {/* View Toggle - SegmentedControl */}
        <SegmentedControl
          items={[
            { value: 'table', label: 'Table', icon: <IconTable /> },
            { value: 'diagram', label: 'Diagram', icon: <IconSitemap /> },
            { value: 'cards', label: 'Cards', icon: <IconLayoutGrid /> },
          ]}
          value={workflowView}
          onValueChange={(value) => onWorkflowViewChange(value as 'table' | 'diagram' | 'cards')}
          size='medium'
          variant='surface'
        />

        {/* Create Assignment and Batch Mode Buttons */}
        <Flex gap='3' align='center'>
          <Tooltip content='You don’t have permission' open={canManage ? false : undefined}>
            <Button
              disabled={!canManage}
              variant='surface'
              color='secondary'
              size='small'
              onClick={() => void handleSetupProject()}
              startIcon={<IconSettings />}
              loading={isSettingUpProject}
            >
              Automatic Setup
            </Button>
          </Tooltip>
          <Tooltip content='You don’t have permission' open={canManage ? false : undefined}>
            <Button
              disabled={!canManage}
              variant='surface'
              color='secondary'
              size='small'
              onClick={onBatchMode}
              startIcon={<IconLayersLinked />}
            >
              Manual Setup
            </Button>
          </Tooltip>
          <Tooltip content='You don’t have permission' open={canManage ? false : undefined}>
            <Button
              disabled={!canManage || isCreatingAssignment}
              variant='contained'
              color='secondary'
              size='small'
              onClick={onCreateAssignment}
              startIcon={<IconPlus />}
              loading={isCreatingAssignment}
            >
              Assignment
            </Button>
          </Tooltip>
        </Flex>
      </Flex>

      {/* Content based on selected view */}
      {assignments.length === 0 ? (
        <Card variant='surface'>
          <EmptyContent
            withIconBox
            size='medium'
            icon={<IconGitBranch />}
            title='No assignments yet'
            description='Create assignments to start the translation workflow'
          >
            <Flex gap='4'>
              <Tooltip content='You don’t have permission' open={canManage ? false : undefined}>
                <Button
                  disabled={!canManage}
                  variant='outlined'
                  size='small'
                  onClick={() => void handleSetupProject()}
                  startIcon={<IconSettings />}
                  loading={isSettingUpProject}
                >
                  Automatic Setup
                </Button>
              </Tooltip>
              <Tooltip content='You don’t have permission' open={canManage ? false : undefined}>
                <Button
                  disabled={!canManage}
                  variant='outlined'
                  color='secondary'
                  size='small'
                  onClick={onBatchMode}
                  startIcon={<IconLayersLinked />}
                >
                  Manual Setup
                </Button>
              </Tooltip>
              <Tooltip content='You don’t have permission' open={canManage ? false : undefined}>
                <Button
                  disabled={!canManage || isCreatingAssignment}
                  variant='outlined'
                  size='small'
                  onClick={onCreateAssignment}
                  startIcon={<IconPlus />}
                  loading={isCreatingAssignment}
                >
                  Assignment
                </Button>
              </Tooltip>
            </Flex>
          </EmptyContent>
        </Card>
      ) : (
        <>
          {workflowView === 'table' && (
            <ProjectWorkflowTable
              assignments={assignments}
              onAssignmentClick={handleAssignmentClick}
              projectId={projectId}
            />
          )}

          {workflowView === 'cards' && (
            <ProjectWorkflowCards
              assignments={assignments}
              nLocales={nLocales}
              onAssignmentClick={handleAssignmentClick}
            />
          )}

          {workflowView === 'diagram' && (
            <ProjectWorkflowDiagram
              assignments={assignments}
              onAssignmentUpdate={onAssignmentUpdate}
            />
          )}
        </>
      )}

      {/* Assignment Details Modal */}
      {selectedAssignment && (
        <AssignmentDetailsModal
          assignment={selectedAssignment}
          isOpen={showAssignmentModal}
          onClose={() => {
            setShowAssignmentModal(false);
            setSelectedAssignment(null);
          }}
          projectId={projectId}
          onAssignmentUpdate={onAssignmentUpdate}
        />
      )}

      {/* Workflow Setup Modal */}
      {workflowData && (
        <WorkflowSetupModal
          isOpen={showWorkflowModal}
          onClose={() => {
            setShowWorkflowModal(false);
            setWorkflowData(null);
          }}
          assignments={workflowData.assignments || []}
          totalAssignments={workflowData.total_assignments || 0}
          totalFiles={workflowData.total_files || 0}
          messages={workflowData.messages || []}
          projectId={projectId}
          projectFiles={
            (data.projectsCache?.projects?.find((p) => String(p.id) === String(projectId))
              ?.parameters?.files_to_translate || []) as Array<{
              file_name: string;
              id: number;
              source_language: string;
              target_languages?: string[];
              methodology?: string;
            }>
          }
          onBatchAssignmentsCreated={() => {
            console.log('🔄 WORKFLOW: Batch assignments created, triggering refresh');
            if (onAssignmentUpdate) {
              // Call the parent's onAssignmentUpdate callback to refresh the assignments
              onAssignmentUpdate({} as Assignment);
            }
          }}
        />
      )}
    </Flex>
  );
};
