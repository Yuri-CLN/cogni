'use client';

import { IconDeviceFloppy, IconPlus, IconTarget } from '@tabler/icons-react';
import React, { useState } from 'react';
import { v4 as uuidV4 } from 'uuid';
import { MilestoneGroupColumn } from './MilestoneGroupColumn';
import { useCustomStatuses, useDragAndDrop, useMilestoneEditing, useMilestonesData } from './hooks';
import type { ExtendedMilestone, ProjectMilestonesProps } from './types';
import { MilestoneMatrixPopup } from '@/app/bid-request/_components/MilestoneMatrixPopup';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyContent,
  Flex,
  MilestoneDetailsModal,
  ScrollArea,
  Spinner,
} from '@/components/ui';
import { toast } from '@/hooks/use-toast';
import { api } from '@/lib/api';
import type { TMilestoneGroup } from '@/types/bidTypes';

export const ProjectMilestones: React.FC<ProjectMilestonesProps> = ({
  project,
  projectId,
  onMilestonesSaved,
  projectAssignments = [],
}) => {
  // Extract project data
  const projectFiles = project?.parameters?.files_to_translate || [];
  const targetLanguages = project?.translate || [];
  const projectMilestoneGroups =
    (project?.parameters as { timeline?: { milestone_groups?: TMilestoneGroup[] } })?.timeline
      ?.milestone_groups || [];

  // Use hooks for data management
  const {
    apiMilestones,
    setApiMilestones,
    apiMilestoneGroups,
    setApiMilestoneGroups,
    milestoneGroups,
    timelineMilestones,
    loadingMilestones,
    fetchMilestones,
  } = useMilestonesData(projectId, projectMilestoneGroups);

  const { customStatuses } = useCustomStatuses();

  // State for modals
  const [showMatrixPopup, setShowMatrixPopup] = useState(false);
  const [selectedGroupForMatrix, setSelectedGroupForMatrix] = useState<string | null>(null);
  const [selectedMilestone, setSelectedMilestone] = useState<ExtendedMilestone | null>(null);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);

  // State for group editing
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupName, setEditingGroupName] = useState<string>('');
  const [newlyAddedGroupIds, setNewlyAddedGroupIds] = useState<Set<string>>(new Set());
  const [deletedGroupIds, setDeletedGroupIds] = useState<Set<string>>(new Set());
  const [hasChanges, setHasChanges] = useState(false);

  // Use editing hook
  const {
    editedMilestones,
    setEditedMilestones,
    editedCreatedMilestones,
    setEditedCreatedMilestones,
    selectedGhostIds,
    setSelectedGhostIds,
    deletedGhostIds,
    setDeletedGhostIds,
    handleMilestoneEdit,
    handleGhostIconClick,
    handleDeleteGhostMilestone,
  } = useMilestoneEditing(deletedGroupIds, setHasChanges);

  // Use drag and drop hook
  const { draggedMilestoneId, handleDragStart, handleDragEnd, handleDragOver, handleDrop } =
    useDragAndDrop(milestoneGroups, setApiMilestoneGroups, setHasChanges);

  // Convert project files to the format expected by the milestone form
  const formattedFiles = projectFiles.map((file) => {
    const isPlaceholder =
      'is_placeholder' in file && typeof file.is_placeholder === 'boolean'
        ? file.is_placeholder
        : false;

    // For placeholder files, extract extension from file_name or use extension field if available
    let extension: string | undefined;
    if (isPlaceholder) {
      extension =
        'extension' in file && typeof file.extension === 'string'
          ? file.extension
          : file.file_name.includes('.')
            ? file.file_name.split('.').pop()
            : undefined;
    }

    return {
      id: (file as { file_uuid?: string; id: number | string }).file_uuid || file.id.toString(),
      name: file.file_name,
      file_name: file.file_name,
      file_size: file.file_size,
      file_type: file.file_type,
      word_count: Number(file.word_count) || 0,
      source_language: file.source_language,
      target_languages: file.target_languages,
      methodology: file.methodology,
      is_placeholder: isPlaceholder,
      extension,
    };
  });

  // Handle group name editing
  const handleGroupNameEdit = (groupId: string, newName: string) => {
    setApiMilestoneGroups((prev) =>
      prev.map((group) => (group.id === groupId ? { ...group, name: newName } : group)),
    );
    setHasChanges(true);
  };

  const handleStartEditGroup = (groupId: string, currentName: string) => {
    setEditingGroupId(groupId);
    setEditingGroupName(currentName);
  };

  const handleFinishEditGroup = () => {
    if (editingGroupId) {
      handleGroupNameEdit(editingGroupId, editingGroupName);
      setEditingGroupId(null);
      setEditingGroupName('');
    }
  };

  const handleAddGroup = () => {
    const newGroupId = uuidV4();
    const newGroup = {
      id: newGroupId,
      name: `Group ${milestoneGroups.length + 1}`,
      milestoneIds: [],
    };
    setApiMilestoneGroups((prev) => [...prev, newGroup]);
    setNewlyAddedGroupIds((prev) => new Set([...prev, newGroupId]));
    setHasChanges(true);
  };

  // Handle delete group
  const handleDeleteGroup = (e: React.MouseEvent, groupId: string) => {
    e.stopPropagation();

    if (newlyAddedGroupIds.has(groupId)) {
      setApiMilestoneGroups((prev) => prev.filter((group) => group.id !== groupId));
      setNewlyAddedGroupIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(groupId);
        return newSet;
      });
      return;
    }

    setDeletedGroupIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(groupId)) {
        newSet.delete(groupId);
      } else {
        newSet.add(groupId);
      }
      setHasChanges(true);
      return newSet;
    });
  };

  // Handle remove newly added milestone
  const handleRemoveNewlyAdded = (milestoneId: string) => {
    const updatedMilestones = apiMilestones.filter((m) => (m.id || m.milestone_id) !== milestoneId);
    setApiMilestones(updatedMilestones);

    const updatedGroups = apiMilestoneGroups.map((group) => ({
      ...group,
      milestoneIds: group.milestoneIds.filter((id: string) => id !== milestoneId),
    }));
    setApiMilestoneGroups(updatedGroups);
  };

  // Handle save changes
  const handleSaveChanges = async () => {
    try {
      const editedGhostMilestones = Array.from(editedMilestones.entries())
        .map(([milestoneId, edits]) => {
          const milestone = apiMilestones.find(
            (m) => (m.id || m.milestone_id) === milestoneId && m.milestone_status === 'drafted',
          );
          if (!milestone) return null;

          return {
            milestone_id: milestoneId,
            name: edits.name !== undefined ? edits.name : milestone.name,
            due_date: edits.due_date !== undefined ? edits.due_date : milestone.due_date,
            files: milestone.files || [],
            languages: milestone.languages || [],
          };
        })
        .filter(Boolean);

      const ghostMilestonesToCreate = Array.from(selectedGhostIds);

      const newlyAddedMilestones = apiMilestones
        .filter((m) => m.isNewlyAdded === true)
        .map((m) => {
          const milestoneId = m.id || m.milestone_id || '';
          return {
            milestone_id: milestoneId,
            name: editedMilestones.get(milestoneId)?.name ?? m.name,
            due_date: editedMilestones.get(milestoneId)?.due_date ?? m.due_date,
            files: m.files || [],
            languages: m.languages || [],
          };
        });

      const deletedGhostIdsArray = Array.from(deletedGhostIds);
      const deletedGroupIdsArray = Array.from(deletedGroupIds);

      const groups = apiMilestoneGroups.filter(
        (group: TMilestoneGroup) => !deletedGroupIds.has(group.id),
      );

      const existingMilestonesUpdate = Array.from(editedCreatedMilestones.entries())
        .map(([milestoneId, edits]) => {
          const milestone = apiMilestones.find(
            (m) => (m.id || m.milestone_id) === milestoneId && m.milestone_status === 'created',
          );
          if (!milestone) return null;

          return {
            task_id: String(milestone.task_id ?? milestone.id ?? ''),
            ...edits,
          };
        })
        .filter(Boolean);

      const response = await api.patch(`/hermes-api/v1/projects/${projectId}/milestones`, {
        edited_draft_milestones: editedGhostMilestones,
        milestones_to_create: ghostMilestonesToCreate,
        newly_added_milestones: newlyAddedMilestones,
        deleted_draft_milestones: deletedGhostIdsArray,
        groups: groups,
        existing_milestones_update: existingMilestonesUpdate,
      });
      if (!response.success) {
        const errorDetail =
          response.data && typeof response.data === 'object' && 'detail' in response.data
            ? String((response.data as { detail?: string }).detail || '')
            : '';
        throw new Error(errorDetail || response.message || `API error ${response.status}`);
      }

      // Reset state after successful save
      setEditedMilestones(new Map());
      setEditedCreatedMilestones(new Map());
      setSelectedGhostIds(new Set());
      setDeletedGhostIds(new Set());
      setDeletedGroupIds(new Set());
      setNewlyAddedGroupIds(new Set());
      setHasChanges(false);

      await fetchMilestones(true);

      const successParts = [];
      if (editedGhostMilestones.length > 0)
        successParts.push(`${editedGhostMilestones.length} drafted milestones updated`);
      if (ghostMilestonesToCreate.length > 0)
        successParts.push(`${ghostMilestonesToCreate.length} milestones created from drafts`);
      if (newlyAddedMilestones.length > 0)
        successParts.push(`${newlyAddedMilestones.length} new milestones added`);
      if (existingMilestonesUpdate.length > 0)
        successParts.push(`${existingMilestonesUpdate.length} existing milestones updated`);
      if (deletedGhostIdsArray.length > 0)
        successParts.push(`${deletedGhostIdsArray.length} milestones deleted`);
      if (deletedGroupIdsArray.length > 0)
        successParts.push(`${deletedGroupIdsArray.length} groups deleted`);

      const successDescription =
        successParts.length > 0 ? successParts.join(', ') + '.' : 'No changes were made.';

      toast.success({
        title: 'Changes Saved',
        description: successDescription,
      });

      if (onMilestonesSaved) {
        onMilestonesSaved();
      }
    } catch (error: unknown) {
      let errorMessage = 'An error occurred while saving milestones';
      let errorTitle = 'Failed to Save Changes';

      if (error instanceof Error) {
        if (error.message === 'Request timeout after 30 seconds') {
          errorTitle = 'Request Timeout';
          errorMessage =
            'The request took too long to process. This might be due to a large number of milestones or a backend issue. Please try again with fewer changes.';
        } else {
          errorMessage = error.message;
        }
      }
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { detail?: string } } };
        if (axiosError.response?.data?.detail) {
          errorMessage = axiosError.response.data.detail;
        }
      }

      toast.error({
        title: errorTitle,
        description: errorMessage,
      });
    }
  };

  // Filter milestones for groups and ungrouped
  const getGroupMilestones = (group: TMilestoneGroup) => {
    return timelineMilestones.filter((m: ExtendedMilestone) => {
      const milestoneId = m.id || m.milestone_id;
      return milestoneId && group.milestoneIds.includes(milestoneId);
    });
  };

  const ungroupedMilestones = timelineMilestones.filter((m: ExtendedMilestone) => {
    const milestoneId = m.id || m.milestone_id;
    return (
      milestoneId &&
      !milestoneGroups.some((g: TMilestoneGroup) => g.milestoneIds.includes(milestoneId))
    );
  });

  // Handle milestone click
  const handleMilestoneClick = (milestone: ExtendedMilestone) => {
    if (milestone.milestone_status === 'created') {
      setSelectedMilestone(milestone);
      setShowMilestoneModal(true);
    }
  };

  // Handle add milestone
  const handleAddMilestone = (groupId: string | null) => {
    setSelectedGroupForMatrix(groupId);
    setShowMatrixPopup(true);
  };

  // Matrix popup handlers
  const handleAddByLanguage = () => {
    if (!selectedGroupForMatrix) return;

    const newMilestones: ExtendedMilestone[] = targetLanguages.map((lang, idx) => {
      const milestoneId = uuidV4();
      return {
        id: milestoneId,
        milestone_id: milestoneId,
        name: `Milestone #${apiMilestones.length + idx + 1}`,
        due_date: '',
        files: [],
        languages: [lang],
        milestone_status: 'drafted' as const,
        isNewlyAdded: true,
      };
    });

    setApiMilestones([...apiMilestones, ...newMilestones]);

    if (selectedGroupForMatrix !== 'ungrouped') {
      const updatedGroups = apiMilestoneGroups.map((group) => {
        if (group.id === selectedGroupForMatrix) {
          return {
            ...group,
            milestoneIds: [
              ...group.milestoneIds,
              ...newMilestones.map((m) => m.id).filter((id): id is string => id !== undefined),
            ],
          };
        }
        return group;
      });
      setApiMilestoneGroups(updatedGroups);
    }

    setHasChanges(true);
    setShowMatrixPopup(false);
    setSelectedGroupForMatrix(null);
  };

  const handleAddByFiles = () => {
    if (!selectedGroupForMatrix) return;

    const newMilestones = formattedFiles.map((file, idx) => {
      const milestoneId = uuidV4();
      return {
        id: milestoneId,
        milestone_id: milestoneId,
        name: `Milestone #${apiMilestones.length + idx + 1}`,
        due_date: '',
        files: [file.id],
        languages: [],
        milestone_status: 'drafted' as const,
        isNewlyAdded: true,
      } as ExtendedMilestone;
    });

    setApiMilestones([...apiMilestones, ...newMilestones]);

    if (selectedGroupForMatrix !== 'ungrouped') {
      const updatedGroups = apiMilestoneGroups.map((group) => {
        if (group.id === selectedGroupForMatrix) {
          return {
            ...group,
            milestoneIds: [
              ...group.milestoneIds,
              ...newMilestones.map((m) => m.id).filter((id): id is string => id !== undefined),
            ],
          };
        }
        return group;
      });
      setApiMilestoneGroups(updatedGroups);
    }

    setHasChanges(true);
    setShowMatrixPopup(false);
    setSelectedGroupForMatrix(null);
  };

  const handleAddByAllCombinations = (selectedCells: Set<string>) => {
    if (!selectedGroupForMatrix) return;

    const newMilestones = Array.from(selectedCells).map((cellKey: string, idx: number) => {
      const [fileIdx, langIdx] = cellKey.split('-');
      const file = formattedFiles[parseInt(fileIdx)];
      const lang = targetLanguages[parseInt(langIdx)];

      const milestoneId = uuidV4();
      return {
        id: milestoneId,
        milestone_id: milestoneId,
        name: `Milestone #${apiMilestones.length + idx + 1}`,
        due_date: '',
        files: file ? [file.id] : [],
        languages: lang ? [lang] : [],
        milestone_status: 'drafted' as const,
        isNewlyAdded: true,
      } as ExtendedMilestone;
    });

    setApiMilestones([...apiMilestones, ...newMilestones]);

    if (selectedGroupForMatrix !== 'ungrouped') {
      const updatedGroups = apiMilestoneGroups.map((group) => {
        if (group.id === selectedGroupForMatrix) {
          return {
            ...group,
            milestoneIds: [
              ...group.milestoneIds,
              ...newMilestones
                .map((m: ExtendedMilestone) => m.id)
                .filter((id): id is string => id !== undefined),
            ],
          };
        }
        return group;
      });
      setApiMilestoneGroups(updatedGroups);
    }

    setHasChanges(true);
    setShowMatrixPopup(false);
    setSelectedGroupForMatrix(null);
  };

  const handleAddSingle = () => {
    if (!selectedGroupForMatrix) return;

    const milestoneId = uuidV4();
    const newMilestone: ExtendedMilestone = {
      id: milestoneId,
      milestone_id: milestoneId,
      name: `Milestone #${apiMilestones.length + 1}`,
      due_date: '',
      files: [],
      languages: [],
      milestone_status: 'drafted' as const,
      isNewlyAdded: true,
    };

    setApiMilestones([...apiMilestones, newMilestone]);

    if (selectedGroupForMatrix !== 'ungrouped') {
      const updatedGroups = apiMilestoneGroups.map((group) => {
        if (group.id === selectedGroupForMatrix) {
          return {
            ...group,
            milestoneIds: [...group.milestoneIds, milestoneId],
          };
        }
        return group;
      });
      setApiMilestoneGroups(updatedGroups);
    }

    setHasChanges(true);
    setShowMatrixPopup(false);
    setSelectedGroupForMatrix(null);
  };

  const handleAddBySelection = (selectedCells: Set<string>) => {
    if (!selectedGroupForMatrix) return;

    const selectedArray = Array.from(selectedCells);
    if (selectedArray.length === 0) return;

    const filesToAdd: string[] = [];
    const languagesToAdd: string[] = [];

    selectedArray.forEach((cellKey: string) => {
      const [fileIdx, langIdx] = cellKey.split('-');
      const file = formattedFiles[parseInt(fileIdx)];
      const lang = targetLanguages[parseInt(langIdx)];

      if (file && !filesToAdd.includes(file.id)) {
        filesToAdd.push(file.id);
      }
      if (lang && !languagesToAdd.includes(lang)) {
        languagesToAdd.push(lang);
      }
    });

    const milestoneId = uuidV4();
    const newMilestone: ExtendedMilestone = {
      id: milestoneId,
      milestone_id: milestoneId,
      name: `Milestone #${apiMilestones.length + 1}`,
      due_date: '',
      files: filesToAdd,
      languages: languagesToAdd,
      milestone_status: 'drafted' as const,
      isNewlyAdded: true,
    };

    setApiMilestones([...apiMilestones, newMilestone]);

    if (selectedGroupForMatrix !== 'ungrouped') {
      const updatedGroups = apiMilestoneGroups.map((group) => {
        if (group.id === selectedGroupForMatrix) {
          return {
            ...group,
            milestoneIds: [...group.milestoneIds, milestoneId],
          };
        }
        return group;
      });
      setApiMilestoneGroups(updatedGroups);
    }

    setHasChanges(true);
    setShowMatrixPopup(false);
    setSelectedGroupForMatrix(null);
  };

  return (
    <Card
      isPanel
      disablePadding
      size='none'
      style={{ display: 'flex', gap: 'var(--space-4)', flexDirection: 'column', flex: 1 }}
    >
      <CardHeader
        disableNegativeMargins
        cardTitle='Project Milestones'
        description='Manage project milestones and delivery dates'
        endSlot={
          <Flex gap='2'>
            <Button
              startIcon={<IconPlus />}
              onClick={handleAddGroup}
              variant='surface'
              size='small'
            >
              Add Group
            </Button>
            <Button
              size='small'
              disabled={!hasChanges}
              startIcon={<IconDeviceFloppy />}
              onClick={() => {
                void handleSaveChanges();
              }}
              variant='classic'
              color='success'
            >
              Save Changes
            </Button>
          </Flex>
        }
      />

      <CardContent
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)',
          marginTop: 'var(--space-2) !important',
        }}
      >
        {loadingMilestones ? (
          <Card variant='surface'>
            <EmptyContent
              withIconBox
              icon={<Spinner />}
              size='medium'
              title='Loading milestones...'
              description='Please wait while we load the milestones for this project'
            />
          </Card>
        ) : milestoneGroups.length === 0 ? (
          <Card variant='surface'>
            <EmptyContent
              withIconBox
              icon={<IconTarget />}
              size='medium'
              title='No milestone groups yet'
              description='Milestone groups will appear here once the project is created'
            />
          </Card>
        ) : (
          <ScrollArea style={{ flex: 1 }} scrollbars='both' type='always'>
            <Flex
              style={{
                display: 'flex',
                gap: '16px',
                flex: 1,
                // height: '100%',
              }}
            >
              {milestoneGroups.map((group: TMilestoneGroup) => (
                <MilestoneGroupColumn
                  key={group.id}
                  group={group}
                  isUngrouped={false}
                  milestones={getGroupMilestones(group)}
                  editedMilestones={editedMilestones}
                  editedCreatedMilestones={editedCreatedMilestones}
                  selectedGhostIds={selectedGhostIds}
                  deletedGhostIds={deletedGhostIds}
                  customStatuses={customStatuses}
                  formattedFiles={formattedFiles}
                  targetLanguages={targetLanguages}
                  draggedMilestoneId={draggedMilestoneId}
                  editingGroupId={editingGroupId}
                  editingGroupName={editingGroupName}
                  deletedGroupIds={deletedGroupIds}
                  onMilestoneClick={handleMilestoneClick}
                  onMilestoneEdit={handleMilestoneEdit}
                  onGhostIconClick={handleGhostIconClick}
                  onDeleteGhostMilestone={handleDeleteGhostMilestone}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onRemoveNewlyAdded={handleRemoveNewlyAdded}
                  onStartEditGroup={handleStartEditGroup}
                  onFinishEditGroup={handleFinishEditGroup}
                  onEditNameChange={setEditingGroupName}
                  onDeleteGroup={handleDeleteGroup}
                  onAddMilestone={handleAddMilestone}
                />
              ))}

              {ungroupedMilestones.length > 0 && (
                <MilestoneGroupColumn
                  group={null}
                  isUngrouped={true}
                  milestones={ungroupedMilestones}
                  editedMilestones={editedMilestones}
                  editedCreatedMilestones={editedCreatedMilestones}
                  selectedGhostIds={selectedGhostIds}
                  deletedGhostIds={deletedGhostIds}
                  customStatuses={customStatuses}
                  formattedFiles={formattedFiles}
                  targetLanguages={targetLanguages}
                  draggedMilestoneId={draggedMilestoneId}
                  editingGroupId={editingGroupId}
                  editingGroupName={editingGroupName}
                  deletedGroupIds={deletedGroupIds}
                  onMilestoneClick={handleMilestoneClick}
                  onMilestoneEdit={handleMilestoneEdit}
                  onGhostIconClick={handleGhostIconClick}
                  onDeleteGhostMilestone={handleDeleteGhostMilestone}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onRemoveNewlyAdded={handleRemoveNewlyAdded}
                  onStartEditGroup={handleStartEditGroup}
                  onFinishEditGroup={handleFinishEditGroup}
                  onEditNameChange={setEditingGroupName}
                  onDeleteGroup={handleDeleteGroup}
                  onAddMilestone={handleAddMilestone}
                />
              )}
            </Flex>
          </ScrollArea>
        )}
      </CardContent>

      {selectedMilestone && (
        <MilestoneDetailsModal
          isOpen={showMilestoneModal}
          onClose={() => {
            setShowMilestoneModal(false);
            setSelectedMilestone(null);
          }}
          milestone={selectedMilestone}
          projectId={projectId}
          projectAssignments={projectAssignments}
          onMilestoneUpdate={() => {
            void fetchMilestones(true);
          }}
        />
      )}

      <MilestoneMatrixPopup
        isOpen={showMatrixPopup}
        onClose={() => {
          setShowMatrixPopup(false);
          setSelectedGroupForMatrix(null);
        }}
        files={formattedFiles}
        languages={targetLanguages}
        onAddByLanguage={handleAddByLanguage}
        onAddByFiles={handleAddByFiles}
        onAddByAllCombinations={handleAddByAllCombinations}
        onAddSingle={handleAddSingle}
        onAddBySelection={handleAddBySelection}
      />
    </Card>
  );
};
