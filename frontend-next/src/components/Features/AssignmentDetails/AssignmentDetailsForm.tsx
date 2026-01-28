'use client';

import React from 'react';
import type { AssignmentUpdateData } from './types';
import { extractFilenameFromTitle, getFileInfo } from './utils';
import { getFileInfoFromExtension } from '@/components/ui/FileFormatIcon/FileFormatIcon';
import { AssignmentTypeBadge, FileFormatIcon, LocaleTag, Select, TextField } from '@/components/ui';
import type { AppData, Assignment } from '@/types/AppData';
import { isZendeskLocaleId, mapLocaleIdToCodeSync } from '@/utils/localeUtils';

interface AssignmentDetailsFormProps {
  assignment: Assignment;
  data: AppData;
  formData: AssignmentUpdateData;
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
  }>;
  errors: Record<string, string>;
  onInputChange: (field: keyof AssignmentUpdateData, value: string | number | undefined) => void;
}

export const AssignmentDetailsForm: React.FC<AssignmentDetailsFormProps> = ({
  assignment,
  data,
  formData,
  statusOptions,
  userOptions,
  errors,
  onInputChange,
}) => {
  const fileInfo = getFileInfo(assignment, data);
  const fileName = fileInfo.name || extractFilenameFromTitle(assignment.title);
  const fileUrl = fileInfo.url;
  const extension = fileName.split('.').pop()?.toLowerCase() || 'txt';
  const fileFormatInfo = getFileInfoFromExtension(extension);

  const isBackwardAssignment =
    assignment.assignment_type === 'assignment_backward_resolution' ||
    assignment.assignment_type === 'assignment_backward_translation';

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
  const sourceLocaleCode =
    typeof assignment.source_locale === 'string'
      ? assignment.source_locale
      : sourceLocaleObj?.code || '';
  const targetLocaleCode =
    typeof assignment.target_locale === 'string'
      ? assignment.target_locale
      : targetLocaleObj?.code || '';

  const displaySourceCode = isBackwardAssignment ? targetLocaleCode : sourceLocaleCode;
  const displayTargetCode = isBackwardAssignment ? sourceLocaleCode : targetLocaleCode;

  const fileDisplay = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <FileFormatIcon
        format={fileFormatInfo?.format}
        color={fileFormatInfo?.color}
        icon={fileFormatInfo?.icon}
        size='2xsmall'
      />
      <span>{fileName}</span>
    </div>
  );

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        height: '100%',
        overflow: 'auto',
        padding: '24px',
      }}
    >
      <div
        style={{
          padding: '16px',
          backgroundColor: 'var(--gray-1)',
          borderRadius: '6px',
          border: '1px solid var(--gray-4)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
          }}
        >
          <div style={{ gridColumn: '1 / -1' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '0.75rem',
                fontWeight: '500',
                color: 'var(--gray-11)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Assignment Title
            </label>
            <span
              style={{
                fontSize: '0.875rem',
                color: 'var(--gray-12)',
                fontWeight: '500',
              }}
            >
              {assignment.title}
            </span>
          </div>

          <div
            style={{
              gridColumn: '1 / -1',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
            }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  color: 'var(--gray-11)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                File
              </label>
              {fileUrl ? (
                <a
                  href={fileUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  style={{
                    display: 'inline-flex',
                    fontSize: '0.875rem',
                    color: 'var(--accent-9)',
                    fontWeight: '500',
                    textDecoration: 'none',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--accent-11)';
                    e.currentTarget.style.textDecoration = 'underline';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--accent-9)';
                    e.currentTarget.style.textDecoration = 'none';
                  }}
                >
                  {fileDisplay}
                </a>
              ) : (
                <div
                  style={{
                    fontSize: '0.875rem',
                    color: 'var(--gray-11)',
                    fontWeight: '500',
                  }}
                >
                  {fileDisplay}
                </div>
              )}
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  color: 'var(--gray-11)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Features
              </label>
              {assignment.source_locale ||
              assignment.assignment_type ||
              assignment.target_locale ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {displaySourceCode && (
                    <LocaleTag
                      localeCode={
                        isZendeskLocaleId(displaySourceCode)
                          ? mapLocaleIdToCodeSync(displaySourceCode)
                          : displaySourceCode
                      }
                      size='small'
                      variant='table'
                    />
                  )}

                  {displaySourceCode && (
                    <span
                      style={{
                        color: 'var(--gray-9)',
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                      }}
                    >
                      →
                    </span>
                  )}

                  {assignment.assignment_type && (
                    <AssignmentTypeBadge
                      assignmentType={assignment.assignment_type}
                      size='xsmall'
                    />
                  )}

                  {displayTargetCode && (
                    <>
                      <span
                        style={{
                          color: 'var(--gray-9)',
                          fontSize: '0.7rem',
                          fontWeight: 'bold',
                        }}
                      >
                        →
                      </span>
                      <LocaleTag
                        localeCode={
                          isZendeskLocaleId(displayTargetCode)
                            ? mapLocaleIdToCodeSync(displayTargetCode)
                            : displayTargetCode
                        }
                        size='small'
                        variant='table'
                      />
                    </>
                  )}
                </div>
              ) : (
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--gray-9)',
                    fontStyle: 'italic',
                  }}
                >
                  —
                </span>
              )}
            </div>
          </div>

          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '0.75rem',
                fontWeight: '500',
                color: 'var(--gray-11)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Created
            </label>
            <span style={{ fontSize: '0.875rem', color: 'var(--gray-12)' }}>
              {new Date(assignment.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '0.75rem',
                fontWeight: '500',
                color: 'var(--gray-11)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Last Updated
            </label>
            <span style={{ fontSize: '0.875rem', color: 'var(--gray-12)' }}>
              {new Date(assignment.updated_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>
      </div>

      <div>
        <h3
          style={{
            margin: '0 0 16px 0',
            fontSize: '1rem',
            fontWeight: '600',
            color: 'var(--gray-12)',
          }}
        >
          Update Assignment
        </h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px',
            marginBottom: '16px',
          }}
        >
          <Select
            label='Status'
            value={
              formData.custom_status_id ? `custom_status-${formData.custom_status_id}` : 'none'
            }
            onValueChange={(value: string) => {
              if (value === 'none') {
                onInputChange('custom_status_id', undefined);
              } else {
                const parts = value.split('-');
                if (parts[0] === 'custom_status' && parts[1]) {
                  const statusId = parseInt(parts[1]);
                  onInputChange('custom_status_id', statusId);
                }
              }
            }}
            options={[{ value: 'none', label: 'No status change' }, ...statusOptions]}
            placeholder='Select status...'
          />

          <TextField
            label='Target Date'
            type='date'
            value={formData.target_date || ''}
            onChange={(e) => onInputChange('target_date', e.target.value)}
          />
        </div>

        <Select
          label='Resource'
          value={formData.resource?.toString() || 'none'}
          onValueChange={(value: string) =>
            onInputChange('resource', value === 'none' ? undefined : parseInt(value))
          }
          options={userOptions}
          placeholder='Select resource...'
        />
      </div>

      {errors.general && (
        <div style={{ color: 'var(--red-11)', fontSize: '0.875rem' }}>{errors.general}</div>
      )}
    </div>
  );
};
