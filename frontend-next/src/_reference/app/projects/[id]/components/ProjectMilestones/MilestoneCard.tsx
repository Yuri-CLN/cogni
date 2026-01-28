'use client';

import { IconChevronDown, IconGhost3, IconX } from '@tabler/icons-react';
import React from 'react';
import type { MilestoneCardProps } from './types';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  DataCell,
  Flex,
  StatusChip,
  StatusSelector,
  type StatusSelectorTriggerProps,
  TextField,
} from '@/components/ui';

export const MilestoneCard: React.FC<MilestoneCardProps> = ({
  milestone,
  variant,
  editedMilestones,
  editedCreatedMilestones,
  selectedGhostIds,
  deletedGhostIds,
  customStatuses,
  formattedFiles,
  targetLanguages: _targetLanguages,
  draggedMilestoneId,
  hideGhostActions = false,
  showDelete = false,
  onDelete,
  onMilestoneClick,
  onMilestoneEdit,
  onGhostIconClick,
  onDeleteGhostMilestone,
  onDragStart,
  onDragEnd,
  onRemoveNewlyAdded,
}) => {
  const files = milestone.files || [];
  const languages = milestone.languages || [];
  const isCreated = milestone.milestone_status === 'created';
  const isDrafted = milestone.milestone_status === 'drafted';
  const isNewlyAdded = milestone.isNewlyAdded === true;
  const showGhostIcon = isDrafted && !isNewlyAdded;
  const showGhostActions = showGhostIcon && !hideGhostActions;
  const milestoneId = String((milestone.id || milestone.milestone_id) ?? '');
  const isGhostSelected = milestoneId ? selectedGhostIds.has(milestoneId) : false;
  const isGhostDeleted = milestoneId ? deletedGhostIds.has(milestoneId) : false;
  const milestoneEdits = milestoneId ? editedMilestones.get(milestoneId) || {} : {};

  const milestoneName =
    (isDrafted ? milestoneEdits : editedCreatedMilestones.get(milestoneId) || {}).name !== undefined
      ? (isDrafted ? milestoneEdits : editedCreatedMilestones.get(milestoneId) || {}).name
      : milestone.name || '';

  const milestoneDueDate =
    (isDrafted ? milestoneEdits : editedCreatedMilestones.get(milestoneId) || {}).due_date !==
    undefined
      ? (isDrafted ? milestoneEdits : editedCreatedMilestones.get(milestoneId) || {}).due_date
      : milestone.due_date || '';

  const cardStyle = {
    marginBottom: variant === 'card' ? 'var(--space-2)' : '8px',
    cursor: 'grab',
    transition: 'all 0.2s ease',
    position: 'relative' as const,
    opacity: isGhostDeleted ? 0.3 : draggedMilestoneId === milestoneId ? 0.5 : 1,
    isolation: 'isolate' as const,
    zIndex: 1,
    ...(variant === 'div' && {
      padding: '12px',
      backgroundColor:
        isGhostSelected || isNewlyAdded
          ? 'var(--accent-2)'
          : isCreated
            ? 'var(--background)'
            : isDrafted
              ? 'var(--gray-2)'
              : 'var(--background)',
      borderRadius: '6px',
      border:
        isGhostSelected || isNewlyAdded
          ? '2px solid var(--accent-7)'
          : isCreated
            ? '1px solid var(--gray-5)'
            : isDrafted
              ? '2px dashed var(--gray-6)'
              : '1px solid var(--gray-5)',
    }),
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (variant === 'div') {
      e.currentTarget.style.boxShadow = '0 2px 8px var(--gray-12)';
      if (isGhostSelected) {
        e.currentTarget.style.borderColor = 'var(--accent-8)';
      } else if (isCreated) {
        e.currentTarget.style.borderColor = 'var(--accent-6)';
      } else if (isDrafted) {
        e.currentTarget.style.borderColor = 'var(--gray-8)';
      } else {
        e.currentTarget.style.borderColor = 'var(--accent-6)';
      }
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    if (variant === 'div') {
      e.currentTarget.style.boxShadow = 'none';
      if (isGhostSelected) {
        e.currentTarget.style.borderColor = 'var(--accent-7)';
      } else if (isCreated) {
        e.currentTarget.style.borderColor = 'var(--gray-5)';
      } else if (isDrafted) {
        e.currentTarget.style.borderColor = 'var(--gray-6)';
      } else {
        e.currentTarget.style.borderColor = 'var(--gray-5)';
      }
    }
  };

  // Determine current status label (edited or original)
  const currentStatusLabel =
    editedCreatedMilestones.get(milestoneId)?.custom_status || milestone.custom_status || '';

  const renderStatusDropdown = () => {
    if (!isCreated) return null;

    // Custom trigger: Button with StatusChip inside
    const customTrigger = ({
      selectedStatus,
      isOpen: _isOpen,
      disabled,
    }: StatusSelectorTriggerProps) => {
      const statusValue =
        selectedStatus?.agent_label || selectedStatus?.name || currentStatusLabel || '';

      return (
        <Button
          // variant='ghost'
          // color='default'
          variant='soft'
          size='xsmall'
          onClick={(e) => e.stopPropagation()}
          disabled={disabled}
          fullWidth={false}
          style={{
            display: 'inline-flex',
            width: 'auto',
            flexGrow: 0,
            // height: 'auto',
            // minHeight: '20px',
          }}
          asChild
        >
          <StatusChip
            entityType='project'
            status={statusValue}
            endIcon={<IconChevronDown size={10} />}
            size='xsmall'
            variant='contained'
          />
        </Button>
      );
    };

    return (
      <div onClick={(e) => e.stopPropagation()}>
        <StatusSelector
          customStatuses={customStatuses}
          selectedStatus={currentStatusLabel}
          onStatusChange={(status) => {
            if (milestoneId) {
              onMilestoneEdit(milestoneId, 'custom_status', status, isCreated);
            }
          }}
          size='small'
          disabled={false}
          trigger={customTrigger}
          entityType='project'
        />
      </div>
    );
  };

  const renderFilesAndLanguages = () => {
    // Prepare file attachments array for DataCell
    const fileAttachments =
      files && files.length > 0
        ? files
            .map((fileId: string | { id?: string }) => {
              const fId = typeof fileId === 'string' ? fileId : fileId?.id;
              const file = formattedFiles.find((f) => f.id === fId?.toString());
              if (!file) return null;
              return {
                id: file.id,
                file_name: file.file_name,
                size: file.file_size,
                is_placeholder: file.is_placeholder || false,
                file_type: file.file_type,
                extension: file.extension,
              };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)
        : [];

    return (
      <Flex gap='2' align='center' wrap='wrap' style={{ maxWidth: '300px' }}>
        {fileAttachments.length > 0 && (
          <DataCell
            type='fileAttachments'
            value={fileAttachments}
            badgeSize='xsmall'
            noWrapper={true}
          />
        )}
        {languages && languages.length > 0 && (
          <DataCell
            type='languages'
            value={languages}
            maxVisible={3}
            chipSize='xsmall'
            noWrapper={true}
          />
        )}
      </Flex>
    );
  };

  if (variant === 'card') {
    return (
      <Card
        key={milestoneId}
        data-milestone-card='true'
        size='xsmall'
        draggable={!isGhostDeleted}
        onDragStart={(e: React.DragEvent<HTMLElement>) =>
          milestoneId && onDragStart(e, milestoneId)
        }
        onDragEnd={onDragEnd}
        onClick={() => {
          if (isCreated) {
            onMilestoneClick(milestone);
          }
        }}
        variant={
          isGhostSelected || isNewlyAdded
            ? 'classic'
            : isCreated
              ? 'classic'
              : isDrafted
                ? 'dashed'
                : 'classic'
        }
        color={
          isGhostSelected || isNewlyAdded
            ? 'primary'
            : isCreated
              ? 'default'
              : isDrafted
                ? 'secondary'
                : 'default'
        }
        style={cardStyle}
      >
        <CardHeader
          startSlot={
            showGhostActions && (
              <Button
                isIconOnly
                variant={isGhostSelected ? 'surface' : 'contained'}
                color={isGhostSelected ? 'primary' : 'default'}
                size='small'
                onClick={(e) => milestoneId && onGhostIconClick(e, milestoneId)}
                style={{
                  opacity: isGhostSelected ? 1 : 0.6,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  flexShrink: 0,
                }}
              >
                <IconGhost3 />
              </Button>
            )
          }
          cardTitle={
            <TextField
              variant='ghost'
              size='small'
              value={milestoneName}
              readOnly={false}
              onChange={(e) =>
                milestoneId && onMilestoneEdit(milestoneId, 'name', e.target.value, isCreated)
              }
              onClick={(e) => e.stopPropagation()}
              style={{
                flex: 1,
                minWidth: 0,
              }}
            />
          }
          endSlot={
            (showGhostActions || isNewlyAdded || showDelete) && (
              <>
                {showGhostActions && (
                  <Button
                    isIconOnly
                    size='xsmall'
                    variant='ghost'
                    color='secondary'
                    onClick={(e) => milestoneId && onDeleteGhostMilestone(e, milestoneId)}
                    style={{
                      color: isGhostDeleted ? 'var(--red-9)' : 'var(--gray-9)',
                      opacity: isGhostDeleted ? 1 : 0.6,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      flexShrink: 0,
                    }}
                  >
                    <IconX />
                  </Button>
                )}
                {isNewlyAdded && (
                  <Button
                    isIconOnly
                    size='xsmall'
                    variant='ghost'
                    color='error'
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveNewlyAdded(milestoneId);
                    }}
                  >
                    <IconX />
                  </Button>
                )}
                {showDelete && milestoneId && onDelete && (
                  <Button
                    isIconOnly
                    size='xsmall'
                    variant='ghost'
                    color='error'
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(milestoneId);
                    }}
                  >
                    <IconX />
                  </Button>
                )}
              </>
            )
          }
        />
        <CardContent
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            gap: 'var(--space-2)',
            flexWrap: 'wrap',
            position: 'relative',
          }}
        >
          <Flex gap='2' justify='between' align='center'>
            <TextField
              type='date'
              size='small'
              value={milestoneDueDate}
              readOnly={false}
              onChange={(e) =>
                milestoneId && onMilestoneEdit(milestoneId, 'due_date', e.target.value, isCreated)
              }
              onClick={(e) => e.stopPropagation()}
              style={{
                // width: '140px',
                flexShrink: 0,
              }}
            />
            {renderStatusDropdown()}
          </Flex>
          {renderFilesAndLanguages()}
        </CardContent>
      </Card>
    );
  }

  // variant === 'div'
  return (
    <div
      key={milestoneId}
      data-milestone-card='true'
      draggable={!isGhostDeleted}
      onDragStart={(e) => milestoneId && onDragStart(e, milestoneId)}
      onDragEnd={onDragEnd}
      onClick={() => {
        if (isCreated) {
          onMilestoneClick(milestone);
        }
      }}
      style={cardStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '6px',
        }}
      >
        {showGhostActions && (
          <div
            onClick={(e) => milestoneId && onGhostIconClick(e, milestoneId)}
            style={{
              color: isGhostSelected ? 'var(--accent-9)' : 'var(--gray-9)',
              opacity: isGhostSelected ? 1 : 0.6,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = isGhostSelected ? '1' : '0.6';
            }}
          >
            <IconGhost3 size={20} />
          </div>
        )}
        <input
          value={milestoneName}
          readOnly={false}
          onChange={(e) =>
            milestoneId && onMilestoneEdit(milestoneId, 'name', e.target.value, isCreated)
          }
          onClick={(e) => e.stopPropagation()}
          style={{
            flex: 1,
            minWidth: 0,
            padding: '4px 8px',
            fontSize: '13px',
            fontWeight: '500',
            color: 'var(--gray-12)',
            border: '1px solid var(--gray-4)',
            borderRadius: '4px',
            backgroundColor: 'var(--background)',
            cursor: 'text',
          }}
        />
        {showGhostActions && (
          <div
            onClick={(e) => onDeleteGhostMilestone(e, milestoneId)}
            style={{
              color: isGhostDeleted ? 'var(--red-9)' : 'var(--gray-9)',
              opacity: isGhostDeleted ? 1 : 0.6,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.color = 'var(--red-9)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = isGhostDeleted ? '1' : '0.6';
              e.currentTarget.style.color = isGhostDeleted ? 'var(--red-9)' : 'var(--gray-9)';
            }}
          >
            <IconX size={20} />
          </div>
        )}
        {isNewlyAdded && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              onRemoveNewlyAdded(milestoneId);
            }}
            style={{
              color: 'var(--red-9)',
              opacity: 0.6,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0.6';
            }}
          >
            <IconX size={20} />
          </div>
        )}
        {showDelete && milestoneId && onDelete && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              onDelete(milestoneId);
            }}
            style={{
              color: 'var(--red-9)',
              opacity: 0.6,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0.6';
            }}
          >
            <IconX size={20} />
          </div>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          flexWrap: 'wrap',
          fontSize: '10px',
          position: 'relative',
        }}
      >
        <Flex gap='2'>
          <TextField
            type='date'
            value={milestoneDueDate}
            readOnly={!isDrafted}
            onChange={(e) =>
              milestoneId && onMilestoneEdit(milestoneId, 'due_date', e.target.value, isCreated)
            }
            onClick={(e) => e.stopPropagation()}
            style={{
              cursor: isDrafted ? 'text' : 'pointer',
              width: '140px',
              flexShrink: 0,
            }}
          />
          {renderStatusDropdown()}
        </Flex>
        <Flex></Flex>
        {renderFilesAndLanguages()}
        {isDrafted && !hideGhostActions && (
          <Button
            onClick={(e) => milestoneId && onDeleteGhostMilestone(e, milestoneId)}
            style={{
              position: 'absolute',
              bottom: '8px',
              right: '8px',
              color: isGhostDeleted ? 'var(--red-9)' : 'var(--gray-9)',
              opacity: isGhostDeleted ? 1 : 0.6,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.color = 'var(--red-9)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = isGhostDeleted ? '1' : '0.6';
              e.currentTarget.style.color = isGhostDeleted ? 'var(--red-9)' : 'var(--gray-9)';
            }}
          >
            <IconX size={20} />
          </Button>
        )}
      </div>
    </div>
  );
};
