'use client';

import React, { useMemo } from 'react';
import type { AssignmentUpdateData } from './types';
import { extractFilenameFromTitle, getFileInfo } from './utils';
import { getFileInfoFromExtension } from '@/components/ui/FileFormatIcon/FileFormatIcon';
import {
  Callout,
  Card,
  CardContent,
  DataCell,
  DataList,
  Flex,
  Heading,
  Link,
  ScrollArea,
  StatusSelector,
  TextField,
  UserSelect,
} from '@/components/ui';
import { useAccess } from '@/hooks';
import { ACCESS_KEYS } from '@/permissions';
import type { AppData, Assignment } from '@/types/AppData';

interface AssignmentDetailsFormProps {
  assignment: Assignment;
  data: AppData;
  formData: AssignmentUpdateData;
  customStatuses: Array<{
    id: number;
    name: string;
    agent_label?: string;
    description?: string;
  }>;
  statusOptions: Array<{
    value: string;
    label: string;
    secondary?: string;
    startIcon?: React.ReactElement;
  }>;
  userOptions: Array<{
    value: string;
    label: string;
    secondary?: string;
    email?: string;
    avatar?: string;
    name?: string;
    first_name?: string;
    last_name?: string;
    photo_url?: string;
  }>;
  errors: Record<string, string>;
  onInputChange: (field: keyof AssignmentUpdateData, value: string | number | undefined) => void;
}

export const AssignmentDetailsTab: React.FC<AssignmentDetailsFormProps> = ({
  assignment,
  data,
  formData,
  customStatuses,
  statusOptions: _statusOptions,
  userOptions,
  errors,
  onInputChange,
}) => {
  const { canManage } = useAccess(ACCESS_KEYS.TASKS);
  const normalizedCustomStatuses = useMemo(() => {
    return customStatuses.map((s) => ({
      ...s,
      agent_label:
        typeof s.agent_label === 'string' && s.agent_label.trim() ? s.agent_label : s.name,
    }));
  }, [customStatuses]);
  const fileInfo = getFileInfo(assignment, data);
  const fileName = fileInfo.name || extractFilenameFromTitle(assignment.title);
  const fileUrl = fileInfo.url;
  const extension = fileName.split('.').pop()?.toLowerCase() || 'txt';
  getFileInfoFromExtension(extension);

  const sourceLocaleObj =
    typeof assignment.source_locale === 'object' &&
    assignment.source_locale !== null &&
    'code' in assignment.source_locale
      ? (assignment.source_locale as { code: string })
      : null;
  const targetLocaleObj =
    typeof assignment.target_locale === 'object' &&
    assignment.target_locale !== null &&
    'code' in assignment.target_locale
      ? (assignment.target_locale as { code: string })
      : null;
  void sourceLocaleObj;
  void targetLocaleObj;

  // Get current status name for StatusSelector
  const currentStatusName = useMemo(() => {
    if (formData.custom_status_id) {
      const status = customStatuses.find((s) => s.id === formData.custom_status_id);
      return status?.agent_label || status?.name || '';
    }
    // Fallback to assignment custom_status if available
    const cs: unknown = assignment.custom_status;
    if (typeof cs === 'string') return cs;
    if (typeof cs === 'object' && cs !== null) {
      const record = cs as Record<string, unknown>;
      return typeof record.value === 'string' ? record.value : '';
    }
    return '';
  }, [formData.custom_status_id, customStatuses, assignment.custom_status]);

  // Prepare user options for UserSelect (already in correct format from hooks)
  const userSelectOptions = useMemo(() => {
    return userOptions;
  }, [userOptions]);

  return (
    <ScrollArea>
      <Card isPanel size='small' asChild>
        <Flex direction='column' gap='5'>
          <Card size='medium' variant='contained' color='secondary'>
            <CardContent>
              <DataList
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 'var(--space-5) var(--space-8)',
                }}
                orientation='vertical'
                size='medium'
              >
                <DataList.Item
                  style={{ gridColumn: '1 / -1' }}
                  label='Assignment Title'
                  value={<DataCell noWrapper type='project' value={assignment.title} />}
                />
                <DataList.Item
                  label='File'
                  value={
                    fileUrl ? (
                      <Link color='gray' href={fileUrl} target='_blank' rel='noopener noreferrer'>
                        <DataCell
                          iconSize='xsmall'
                          size='2xsmall'
                          type='fileName'
                          filename={fileName}
                          showIcon={true}
                          value={fileName}
                        />
                      </Link>
                    ) : (
                      <DataCell noWrapper type='fileName' filename={fileName} showIcon={true} />
                    )
                  }
                />
                <DataList.Item
                  label='Features'
                  value={<DataCell noWrapper type='typeAndLanguage' assignment={assignment} />}
                />
                <DataList.Item
                  label='Created'
                  value={
                    <DataCell
                      noWrapper
                      type='datetime'
                      value={assignment.created_at}
                      relative={false}
                    />
                  }
                />
                <DataList.Item
                  label='Last Updated'
                  value={
                    <DataCell
                      noWrapper
                      type='datetime'
                      value={assignment.updated_at}
                      relative={false}
                    />
                  }
                />
              </DataList>
            </CardContent>
          </Card>

          <Flex direction='column' gap='4' mt='2'>
            <Heading size='xsmall' weight='medium'>
              Update Assignment
            </Heading>

            <Flex gap='4' wrap='wrap'>
              <Flex direction='column' gap='2' style={{ flex: '1 1 300px' }}>
                <StatusSelector
                  disabled={!canManage}
                  label='Status'
                  customStatuses={normalizedCustomStatuses}
                  selectedStatus={currentStatusName}
                  onStatusChange={(statusName: string) => {
                    const status = normalizedCustomStatuses.find(
                      (s) => s.agent_label === statusName || s.name === statusName,
                    );
                    onInputChange('custom_status_id', status?.id);
                  }}
                  entityType='assignment'
                  placeholder='Select status...'
                  size='medium'
                  mode='select'
                />
              </Flex>

              <Flex direction='column' gap='2' style={{ flex: '1 1 300px' }}>
                <TextField
                  disabled={!canManage}
                  size='medium'
                  label='Target Date'
                  type='date'
                  value={formData.target_date || ''}
                  onChange={(e) => onInputChange('target_date', e.target.value)}
                />
              </Flex>
            </Flex>

            <Flex direction='column' gap='2'>
              <UserSelect
                disabled={!canManage}
                label='Resource'
                value={formData.resource?.toString() || 'none'}
                onValueChange={(value: string) =>
                  onInputChange('resource', value === 'none' ? undefined : parseInt(value))
                }
                options={userSelectOptions}
                placeholder='Select resource...'
                emptyValue='none'
                emptyOptionLabel='No resource assigned'
                size='medium'
              />
            </Flex>
          </Flex>

          {errors.general && (
            <Callout size='xsmall' color='error'>
              {errors.general}
            </Callout>
          )}
        </Flex>
      </Card>
    </ScrollArea>
  );
};
