'use client';

import { IconEdit, IconTrash, IconChevronDown } from '@tabler/icons-react';
import {
  Card,
  CardContent,
  Flex,
  Text,
  StatusChip,
  StatusSelector,
  IconButton,
  Table,
  Button,
  type StatusSelectorTriggerProps,
} from '@/components/ui';
import type { Participant } from '@/types/projects';
import { useParticipantStatuses } from '../_hooks/useParticipantStatuses';

interface ParticipantCardProps {
  participant: Participant;
  onEdit: (participantId: string) => void;
  onDelete: (participantId: string) => void;
  onStatusChange: (participantId: string, newStatus: string) => void;
}

export function ParticipantCard({ participant, onEdit, onDelete, onStatusChange }: ParticipantCardProps) {
  const participantStatuses = useParticipantStatuses();

  // Custom trigger for StatusSelector with StatusChip
  const customTrigger = ({
    selectedStatus,
    isOpen: _isOpen,
    disabled,
  }: StatusSelectorTriggerProps) => {
    const statusValue =
      selectedStatus?.agent_label || selectedStatus?.name || participant.status || '';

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

  const demographicsEntries = Object.entries(participant.demographics);

  return (
    <Card variant='contained' color='secondary' size='small' className='participant-card'>
      <CardContent>
        <Flex direction='column' gap='3' p='3'>
          {/* Header */}
          <Flex justify='between' align='start' className='participant-card__header'>
            <Flex direction='column' gap='2' flex='1'>
              <Flex align='center' gap='3' wrap='wrap'>
                <Text size='medium' weight='bold'>
                  {participant.codedId}
                </Text>
                <div onClick={(e) => e.stopPropagation()}>
                  <StatusSelector
                    customStatuses={participantStatuses}
                    selectedStatus={participant.status}
                    onStatusChange={(newStatus) => onStatusChange(participant.id, newStatus)}
                    entityType='participant'
                    size='small'
                    disabled={false}
                    trigger={customTrigger}
                  />
                </div>
                <Text size='xsmall' color='gray'>
                  Created: {new Date(participant.createdAt).toLocaleDateString()}
                </Text>
              </Flex>
            </Flex>
            <Flex gap='2' className='participant-card__actions'>
              <IconButton variant='ghost' size='small' onClick={() => onEdit(participant.id)}>
                <IconEdit size={16} />
              </IconButton>
              <IconButton
                variant='ghost'
                size='small'
                onClick={() => onDelete(participant.id)}
                style={{ color: 'var(--red-9)' }}
              >
                <IconTrash size={16} />
              </IconButton>
            </Flex>
          </Flex>

          {/* Demographics Table */}
          {demographicsEntries.length > 0 && (
            <div className='participant-card__demographics'>
              <Table.Root size='small' variant='surface' columns='1fr 1fr'>
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>Question</Table.HeaderCell>
                    <Table.HeaderCell>Answer</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {demographicsEntries.map(([key, value]) => (
                    <Table.Row key={key}>
                      <Table.Cell>
                        <Text size='xsmall' weight='medium' style={{ textTransform: 'capitalize' }}>
                          {key.replace(/_/g, ' ')}
                        </Text>
                      </Table.Cell>
                      <Table.Cell>
                        <Text size='xsmall' color='gray'>
                          {Array.isArray(value) ? value.join(', ') : String(value)}
                        </Text>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </div>
          )}
        </Flex>
      </CardContent>
    </Card>
  );
}
