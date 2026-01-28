'use client';

import { IconEdit, IconTrash, IconChevronDown, IconDots } from '@tabler/icons-react';
import type { ColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';
import {
  StatusChip,
  StatusSelector,
  IconButton,
  Flex,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Button,
  type StatusSelectorTriggerProps,
  ListItem,
} from '@/components/ui';
import { NewDataGrid } from '@/components/ui/NewDataGrid';
import type { Participant } from '@/types/projects';
import { useParticipantStatuses } from '../_hooks/useParticipantStatuses';
import { ParticipantCard } from './ParticipantCard';

interface ParticipantsDataGridProps {
  participants: Participant[];
  loading?: boolean;
  onStatusChange: (participantId: string, newStatus: string) => void;
  onEdit: (participantId: string) => void;
  onDelete: (participantId: string) => void;
  viewMode?: 'table' | 'cards';
}

export function ParticipantsDataGrid({
  participants,
  loading = false,
  onStatusChange,
  onEdit,
  onDelete,
  viewMode = 'table',
}: ParticipantsDataGridProps) {
  const participantStatuses = useParticipantStatuses();

  const columns = useMemo<ColumnDef<Participant, unknown>[]>(() => {
    return [
      {
        accessorKey: 'codedId',
        header: 'Participant ID',
        enableSorting: true,
        meta: {
          cell: {
            variant: 'text',
            size: 'small',
          },
          size: 150,
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        enableSorting: true,
        meta: {
          cell: {
            render: (row: Participant) => {
              const currentStatus = row.status;
              const selectedStatusObj = participantStatuses.find(
                (s) => s.value === currentStatus || s.name === currentStatus || s.agent_label === currentStatus,
              );

              // Custom trigger: Button with StatusChip inside
              const customTrigger = ({
                selectedStatus,
                isOpen: _isOpen,
                disabled,
              }: StatusSelectorTriggerProps) => {
                const statusValue =
                  selectedStatus?.agent_label || selectedStatus?.name || currentStatus || '';

                return (
                  <Button
                    variant='soft'
                    size='xsmall'
                    onClick={(e) => e.stopPropagation()}
                    disabled={disabled}
                    fullWidth={false}
                    style={{
                      display: 'inline-flex',
                      width: 'auto',
                      flexGrow: 0,
                    }}
                    asChild
                  >
                    <StatusChip
                      entityType='participant'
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
                    customStatuses={participantStatuses}
                    selectedStatus={currentStatus}
                    onStatusChange={(newStatus) => onStatusChange(row.id, newStatus)}
                    entityType='participant'
                    size='small'
                    disabled={false}
                    trigger={customTrigger}
                  />
                </div>
              );
            },
          },
          size: 180,
        },
      },
      {
        id: 'demographics',
        header: 'Demographics',
        enableSorting: false,
        accessorFn: (row) => {
          // Show first 2-3 demographic fields as preview
          const entries = Object.entries(row.demographics);
          return entries.slice(0, 3).map(([key, value]) => {
            const displayValue = Array.isArray(value) ? value.join(', ') : String(value);
            return `${key.replace(/_/g, ' ')}: ${displayValue}`;
          }).join('; ');
        },
        meta: {
          cell: {
            variant: 'text',
            size: 'small',
            truncate: true,
          },
          size: '1fr',
        },
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        enableSorting: true,
        accessorFn: (row) => new Date(row.createdAt).toISOString(),
        meta: {
          cell: {
            variant: 'date',
            size: 'small',
          },
          size: 150,
        },
      },
      {
        id: 'edit',
        header: '',
        enableSorting: false,
        meta: {
          systemColumn: true,
          header: {
            hideHeader: true,
          },
          cell: {
            render: (row: Participant) => (
              <Flex justify='center'>
                <IconButton variant='ghost' size='small' onClick={() => onEdit(row.id)} aria-label='Edit participant'>
                  <IconEdit size={16} />
                </IconButton>
              </Flex>
            ),
          },
          size: 70,
        },
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        meta: {
          systemColumn: true,
          header: {
            hideHeader: true,
          },
          cell: {
            render: (row: Participant) => (
              <Flex justify='center'>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <IconButton variant='ghost' size='small' aria-label='Open participant actions'>
                      <IconDots size={16} />
                    </IconButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuItem
                      onSelect={() => onDelete(row.id)}
                      style={{ color: 'var(--red-9)' }}
                      asChild
                    >
                      <ListItem startIcon={<IconTrash size={16} />} primary='Delete' />
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Flex>
            ),
          },
          size: 70,
        },
      },
    ];
  }, [participantStatuses, onStatusChange, onEdit, onDelete]);

  const isCardsView = viewMode === 'cards';

  return (
    <NewDataGrid
      data={participants}
      columns={columns}
      view={isCardsView ? 'custom' : 'table'}
      loading={loading}
      enableSorting={true}
      enableFiltering={true}
      enablePagination={true}
      enableColumnVisibility={!isCardsView}
      searchPlaceholder='Search participants...'
      emptyMessage='No participants found'
      className={isCardsView ? 'project-participants__cards' : 'project-participants__table'}
      preferences={{
        key: 'participants-table',
        version: 1,
      }}
      getRowId={(row) => row.id}
      renderItem={
        isCardsView
          ? ({ row }) => (
              <ParticipantCard
                participant={row}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
              />
            )
          : undefined
      }
      itemsContainerStyle={
        isCardsView
          ? {
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '12px',
            }
          : undefined
      }
      scrollMode={isCardsView ? 'container' : 'table'}
      stickyHeader={!isCardsView}
      sortingDropdown={
        isCardsView
          ? {
              enabled: true,
              allowDirection: true,
              options: [
                { id: 'codedId', label: 'Participant ID' },
                { id: 'status', label: 'Status' },
                { id: 'createdAt', label: 'Created' },
              ],
            }
          : undefined
      }
    />
  );
}
