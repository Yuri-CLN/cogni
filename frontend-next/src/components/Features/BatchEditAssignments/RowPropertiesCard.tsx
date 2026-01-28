'use client';

import { IconClick } from '@tabler/icons-react';
import React, { useMemo } from 'react';
import type { BatchEditAssignmentData } from './types';
import {
  AssignmentTypeBadge,
  Card,
  CardContent,
  EmptyContent,
  Flex,
  Label,
  LanguageSelect,
  TextField,
  type UserOption,
  UserSelect,
} from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';

interface RowPropertiesCardProps {
  selectedRowIndex: number | null;
  editableRowData: BatchEditAssignmentData | null;
  onDataChange: (field: string, value: unknown) => void;
  users: Array<{ id: number; name?: string }>;
  sourceLocaleOptions: Array<{ value: string; label: string }>;
  targetLocaleOptions: Array<{ value: string; label: string }>;
}

export const RowPropertiesCard: React.FC<RowPropertiesCardProps> = ({
  selectedRowIndex,
  editableRowData,
  onDataChange,
  users,
  sourceLocaleOptions,
  targetLocaleOptions,
}) => {
  const { nLocales } = useAppData();

  // Convert locale IDs from options to codes for filterByCodes
  const sourceLocaleCodes = useMemo(() => {
    return sourceLocaleOptions
      .map((option) => {
        const locale = nLocales.find(
          (l) => String(l.id) === option.value || String(l.value) === option.value,
        );
        return locale?.code || locale?.value || option.value;
      })
      .filter(Boolean);
  }, [sourceLocaleOptions, nLocales]);

  const targetLocaleCodes = useMemo(() => {
    return targetLocaleOptions
      .map((option) => {
        const locale = nLocales.find(
          (l) => String(l.id) === option.value || String(l.value) === option.value,
        );
        return locale?.code || locale?.value || option.value;
      })
      .filter(Boolean);
  }, [targetLocaleOptions, nLocales]);

  // Convert users to UserOption format
  const userOptions: UserOption[] = useMemo(() => {
    return users.map((user) => ({
      value: user.id.toString(),
      label: user.name || `User ${user.id}`,
      name: user.name,
    }));
  }, [users]);

  if (selectedRowIndex === null || !editableRowData) {
    return (
      <Card size='xsmall' variant='contained' color='secondary'>
        <EmptyContent
          // withIconBox
          size='small'
          style={{ minHeight: 100 }}
          icon={<IconClick />}
          description='Click on a row to view and edit its properties'
        />
      </Card>
    );
  }

  return (
    <Card variant='contained' color='secondary'>
      <CardContent>
        <Flex direction='column' gap='4'>
          {/* First Row: Description, Assigned Resource */}
          <Flex
            style={{
              display: 'flex',
              gap: '8px',
              marginBottom: '8px',
              alignItems: 'flex-end',
            }}
          >
            <div style={{ flex: 2 }}>
              <TextField
                variant='surface'
                label='Description'
                value={editableRowData.description || ''}
                onChange={(e) => {
                  onDataChange('description', e.target.value);
                }}
                size='small'
              />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <UserSelect
                  label='Assigned Resource'
                  variant='surface'
                  value={editableRowData.assigned_resource_id?.toString() || ''}
                  onValueChange={(value) => {
                    onDataChange('assigned_resource_id', value ? parseInt(value) : null);
                  }}
                  size='small'
                  options={userOptions}
                  placeholder='Select resource...'
                  emptyOptionLabel='Select resource...'
                  emptyValue=''
                  showEmail={false}
                />
              </div>
            </div>
          </Flex>

          {/* Second Row: Source Locale -> Assignment Type -> Target Locale */}
          <Flex
            gap='6'
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px',
            }}
          >
            {/* Source Locale */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                minWidth: '120px',
              }}
            >
              <LanguageSelect
                label='Source Locale'
                variant='contained'
                value={editableRowData.source_locale || undefined}
                onValueChange={(value) => {
                  onDataChange('source_locale', value);
                }}
                size='small'
                placeholder='Select source locale...'
                filterByCodes={sourceLocaleCodes.length > 0 ? sourceLocaleCodes : undefined}
                chipVariant='contained'
              />
            </div>

            {/* Arrow */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                color: 'var(--gray-9)',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                marginTop: '20px',
              }}
            >
              →
            </div>

            {/* Assignment Type (Auto Width) */}
            <Flex direction='column' gap='1'>
              <Label>Assignment Type</Label>
              <Flex style={{ height: '32px' }}>
                <AssignmentTypeBadge
                  assignmentType={editableRowData.assignment_type}
                  size='large'
                />
              </Flex>
            </Flex>

            {/* Arrow */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                color: 'var(--gray-9)',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                marginTop: '20px',
              }}
            >
              →
            </div>

            <LanguageSelect
              label='Target Locale'
              variant='contained'
              value={editableRowData.target_locale || undefined}
              onValueChange={(value) => {
                onDataChange('target_locale', value);
              }}
              size='small'
              placeholder='Select target locale...'
              filterByCodes={targetLocaleCodes.length > 0 ? targetLocaleCodes : undefined}
              chipVariant='contained'
            />

            {/* Target Date (Auto Width) */}
            <TextField
              label=' Target Date'
              type='date'
              variant='contained'
              value={editableRowData.target_date || ''}
              onChange={(e) => {
                onDataChange('target_date', e.target.value);
              }}
              size='small'
            />
          </Flex>
        </Flex>
      </CardContent>
    </Card>
  );
};
