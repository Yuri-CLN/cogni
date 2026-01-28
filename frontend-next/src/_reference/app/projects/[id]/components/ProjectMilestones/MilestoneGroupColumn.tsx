'use client';

import { IconInbox, IconPlus } from '@tabler/icons-react';
import React from 'react';
import { MilestoneCard } from './MilestoneCard';
import { MilestoneGroupHeader } from './MilestoneGroupHeader';
import type { MilestoneGroupColumnProps } from './types';
import { Button, Card, CardContent, CardFooter, EmptyContent, ScrollArea } from '@/components/ui';

export const MilestoneGroupColumn: React.FC<MilestoneGroupColumnProps> = ({
  group,
  isUngrouped = false,
  milestones,
  editedMilestones,
  editedCreatedMilestones,
  selectedGhostIds,
  deletedGhostIds,
  customStatuses,
  formattedFiles,
  targetLanguages,
  draggedMilestoneId,
  editingGroupId,
  editingGroupName,
  deletedGroupIds,
  hideGhostActions = false,
  showDelete = false,
  onDeleteMilestone,
  enableUngroupedDrop = false,
  onUngroupedDrop,
  draggedFromGroupId,
  draggedStartY,
  ungroupedDropOffset = 12,
  onMilestoneClick,
  onMilestoneEdit,
  onGhostIconClick,
  onDeleteGhostMilestone,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  onRemoveNewlyAdded,
  onStartEditGroup,
  onFinishEditGroup,
  onEditNameChange,
  onDeleteGroup,
  onAddMilestone,
}) => {
  const shouldDropToUngrouped = (e: React.DragEvent): boolean => {
    if (!enableUngroupedDrop || !onUngroupedDrop) return false;
    if (draggedStartY === null || draggedStartY === undefined || !draggedFromGroupId || !group)
      return false;
    if (draggedFromGroupId !== group.id) return false;
    return e.clientY - draggedStartY >= ungroupedDropOffset;
  };
  if (isUngrouped) {
    return (
      <Card asChild disablePadding size='xsmall' color='secondary' variant='dashed'>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDragOver(e);
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDrop(e, 'ungrouped');
          }}
          style={{
            flexShrink: 0,
            flexGrow: 1,
            maxWidth: 360,
            display: 'flex',
            flexDirection: 'column',
            transition: 'all 0.15s ease',
            position: 'relative',
            minWidth: 350,
          }}
        >
          <MilestoneGroupHeader
            group={null}
            isUngrouped={true}
            editingGroupId={editingGroupId}
            editingGroupName={editingGroupName}
            deletedGroupIds={deletedGroupIds}
            onStartEdit={onStartEditGroup}
            onFinishEdit={onFinishEditGroup}
            onEditNameChange={onEditNameChange}
            onDeleteGroup={onDeleteGroup}
          />
          <CardContent
            style={{
              position: 'relative',
              zIndex: 1,
              flex: 1,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <ScrollArea className='custom-scrollbar' style={{ flex: 1 }}>
              {milestones.length === 0 ? (
                <Card size='xsmall' variant='dashed' style={{ height: '100%' }}>
                  <EmptyContent
                    withIconBox
                    icon={<IconInbox />}
                    description='No milestones yet'
                    size='small'
                  />
                </Card>
              ) : (
                milestones.map((milestone, idx) => {
                  const milestoneId = (milestone.id || milestone.milestone_id) ?? '';
                  return (
                    <MilestoneCard
                      key={milestoneId || idx}
                      milestone={milestone}
                      variant='card'
                      editedMilestones={editedMilestones}
                      editedCreatedMilestones={editedCreatedMilestones}
                      selectedGhostIds={selectedGhostIds}
                      deletedGhostIds={deletedGhostIds}
                      customStatuses={customStatuses}
                      formattedFiles={formattedFiles}
                      targetLanguages={targetLanguages}
                      draggedMilestoneId={draggedMilestoneId}
                      hideGhostActions={hideGhostActions}
                      showDelete={showDelete}
                      onDelete={onDeleteMilestone}
                      onMilestoneClick={onMilestoneClick}
                      onMilestoneEdit={onMilestoneEdit}
                      onGhostIconClick={onGhostIconClick}
                      onDeleteGhostMilestone={onDeleteGhostMilestone}
                      onDragStart={onDragStart}
                      onDragEnd={onDragEnd}
                      onRemoveNewlyAdded={onRemoveNewlyAdded}
                    />
                  );
                })
              )}
            </ScrollArea>
          </CardContent>
          <CardFooter>
            <Button
              startIcon={<IconPlus />}
              onClick={() => onAddMilestone('ungrouped')}
              variant='ghost'
              size='small'
              fullWidth
            >
              Add Milestone
            </Button>
          </CardFooter>
        </div>
      </Card>
    );
  }

  if (!group) return null;

  return (
    <Card
      asChild
      disablePadding
      size='xsmall'
      color={!deletedGroupIds.has(group.id) ? 'secondary' : 'error'}
      variant={deletedGroupIds.has(group.id) ? 'dashed' : 'contained'}
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onDragOver(e);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (shouldDropToUngrouped(e)) {
            onUngroupedDrop?.(e);
            return;
          }
          onDrop(e, group.id);
        }}
        style={{
          flexShrink: 0,
          flexGrow: 1,
          maxWidth: 360,
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.15s ease',
          position: 'relative',
          minWidth: 350,
        }}
      >
        <MilestoneGroupHeader
          group={group}
          isUngrouped={false}
          editingGroupId={editingGroupId}
          editingGroupName={editingGroupName}
          deletedGroupIds={deletedGroupIds}
          onStartEdit={onStartEditGroup}
          onFinishEdit={onFinishEditGroup}
          onEditNameChange={onEditNameChange}
          onDeleteGroup={onDeleteGroup}
        />
        <CardContent
          style={{
            position: 'relative',
            zIndex: 1,
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <ScrollArea className='custom-scrollbar' style={{ flex: 1 }}>
            {milestones.length === 0 ? (
              <Card size='xsmall' variant='dashed' style={{ height: '100%' }}>
                <EmptyContent
                  withIconBox
                  icon={<IconInbox />}
                  description='No milestones yet'
                  size='small'
                />
              </Card>
            ) : (
              milestones.map((milestone, idx) => {
                const milestoneId = (milestone.id || milestone.milestone_id) ?? '';
                return (
                  <MilestoneCard
                    key={milestoneId || idx}
                    milestone={milestone}
                    variant='card'
                    editedMilestones={editedMilestones}
                    editedCreatedMilestones={editedCreatedMilestones}
                    selectedGhostIds={selectedGhostIds}
                    deletedGhostIds={deletedGhostIds}
                    customStatuses={customStatuses}
                    formattedFiles={formattedFiles}
                    targetLanguages={targetLanguages}
                    draggedMilestoneId={draggedMilestoneId}
                    hideGhostActions={hideGhostActions}
                    showDelete={showDelete}
                    onDelete={onDeleteMilestone}
                    onMilestoneClick={onMilestoneClick}
                    onMilestoneEdit={onMilestoneEdit}
                    onGhostIconClick={onGhostIconClick}
                    onDeleteGhostMilestone={onDeleteGhostMilestone}
                    onDragStart={onDragStart}
                    onDragEnd={onDragEnd}
                    onRemoveNewlyAdded={onRemoveNewlyAdded}
                  />
                );
              })
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter>
          <Button
            startIcon={<IconPlus />}
            onClick={() => onAddMilestone(group.id)}
            variant='ghost'
            size='small'
            fullWidth
          >
            Add Milestone
          </Button>
        </CardFooter>
      </div>
    </Card>
  );
};
