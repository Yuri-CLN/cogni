'use client';

import {
  IconArrowBackUp,
  IconArrowLeft,
  IconBolt,
  IconRefresh,
  IconRotate2,
} from '@tabler/icons-react';
import React from 'react';
import { Badge, Button, CardHeader, Flex, Spinner } from '@/components/ui';

interface BatchEditAssignmentsHeaderProps {
  isCreatingAssignments: boolean;
  isRefreshing: boolean;
  isUpdatingAndCreating: boolean;
  onClose: () => void;
  onRevertChange: () => void;
  onClearChanges: () => void;
  onUpdateAndCreate: () => void;
}

export const BatchEditAssignmentsHeader: React.FC<BatchEditAssignmentsHeaderProps> = ({
  isCreatingAssignments,
  isRefreshing,
  isUpdatingAndCreating,
  onClose,
  onRevertChange,
  onClearChanges,
  onUpdateAndCreate,
}) => {
  return (
    <CardHeader
      divider
      cardTitle='Batch Edit Assignments'
      startSlot={
        <Flex gap='2' flexShrink='0'>
          <Button variant='outlined' startIcon={<IconArrowLeft />} onClick={onClose} size='xsmall'>
            Back to Project
          </Button>
          {isCreatingAssignments ||
            (isRefreshing && (
              <Badge
                color='info'
                ml='2'
                startIcon={<IconRefresh size={12} className='animate-spin' />}
              >
                {isCreatingAssignments ? 'Creating...' : 'Updating...'}
              </Badge>
            ))}
        </Flex>
      }
      endSlot={
        <Flex gap='2'>
          <Button
            variant='outlined'
            onClick={onRevertChange}
            startIcon={<IconArrowBackUp />}
            isIconOnly
          />
          <Button
            variant='outlined'
            onClick={onClearChanges}
            startIcon={<IconRotate2 />}
            isIconOnly
          />
          <Button
            variant='contained'
            color='warning'
            onClick={onUpdateAndCreate}
            disabled={isUpdatingAndCreating}
            startIcon={isUpdatingAndCreating ? <Spinner /> : <IconBolt />}
            title='Update existing assignments and create new ones'
          >
            {isUpdatingAndCreating ? 'Processing...' : 'Update & Create'}
          </Button>
        </Flex>
      }
    />
  );
};
