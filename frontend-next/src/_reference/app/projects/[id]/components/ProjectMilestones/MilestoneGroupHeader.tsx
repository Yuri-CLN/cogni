'use client';

import { IconX } from '@tabler/icons-react';
import React from 'react';
import type { MilestoneGroupHeaderProps } from './types';
import { Button, CardHeader, TextField } from '@/components/ui';

export const MilestoneGroupHeader: React.FC<MilestoneGroupHeaderProps> = ({
  group,
  isUngrouped = false,
  editingGroupId,
  editingGroupName,
  deletedGroupIds,
  onStartEdit,
  onFinishEdit,
  onEditNameChange,
  onDeleteGroup,
}) => {
  if (isUngrouped) {
    return (
      <CardHeader>
        <span
          style={{
            fontSize: '14px',
            fontWeight: '600',
            color: 'var(--gray-11)',
          }}
        >
          Ungrouped
        </span>
      </CardHeader>
    );
  }

  if (!group) return null;

  const isDeleted = deletedGroupIds.has(group.id);
  const isEditing = editingGroupId === group.id;

  return (
    <CardHeader
      style={{
        opacity: isDeleted ? 0.4 : 1,
      }}
      endSlot={
        <Button
          variant='ghost'
          isIconOnly
          color='error'
          onClick={(e) => onDeleteGroup(e, group.id)}
        >
          <IconX />
        </Button>
      }
    >
      {isEditing ? (
        <TextField
          value={editingGroupName}
          onChange={(e) => onEditNameChange(e.target.value)}
          onBlur={onFinishEdit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onFinishEdit();
            }
          }}
          autoFocus
          size='medium'
          style={{
            width: '100%',
          }}
        />
      ) : (
        <span
          onClick={() => onStartEdit(group.id, group.name)}
          style={{
            cursor: 'pointer',
            flex: 1,
          }}
        >
          {group.name}
        </span>
      )}
    </CardHeader>
  );
};
