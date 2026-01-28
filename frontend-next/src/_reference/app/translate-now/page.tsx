'use client';

import { motion } from 'framer-motion';
import { IconCloudUpload, IconFileText, IconX } from '@tabler/icons-react';
import React, { useEffect, useState } from 'react';
import {
  Button,
  Container,
  Flex,
  MultiSelect,
  PageHeader,
  Section,
  Select,
  Switch,
  TextField,
} from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAppData } from '@/context/AppDataContext';
import { toast } from '@/hooks/use-toast';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { getEnhancedLocaleOptions } from '@/utils/localeUtils';

interface TranslateNowResponse {
  success: boolean;
  message: string;
  workflow_id?: string;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function parseTranslateNowResponse(value: unknown): TranslateNowResponse {
  if (!isRecord(value)) {
    return { success: false, message: 'Invalid response' };
  }

  const success = typeof value.success === 'boolean' ? value.success : false;
  const message = typeof value.message === 'string' ? value.message : 'Invalid response';
  const workflow_id = typeof value.workflow_id === 'string' ? value.workflow_id : undefined;

  return { success, message, workflow_id };
}

export default function TranslateNowPage() {
  useRouteGuard(ROUTES.TRANSLATE_NOW);

  const { currentOrganization, nLocales, nLocalesLoading, loadNLocales, users, getUsers } =
    useAppData();
  const [formData, setFormData] = useState({
    sourceLocale: 'en-us', // Default to American English
    targetLocales: [] as string[],
    files: [] as File[],
    useCustomDate: false,
    targetDate: '',
    addReview: false,
    assignedResourceId: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Load nLocales if not available
  useEffect(() => {
    if (nLocales.length === 0 && !nLocalesLoading) {
      console.log('🌍 Translate-now: Loading nLocales as fallback');
      loadNLocales();
    }
  }, [nLocales.length, nLocalesLoading, loadNLocales]);

  // Fetch users on component mount and when organization changes
  useEffect(() => {
    if (currentOrganization?.id) {
      setLoadingUsers(true);
      getUsers().finally(() => setLoadingUsers(false));
    }
  }, [currentOrganization?.id, getUsers]);

  // Enhanced locale options with native names
  const enhancedLocales = getEnhancedLocaleOptions(nLocales);

  // Set today's date as default when custom date is enabled
  useEffect(() => {
    if (formData.useCustomDate && !formData.targetDate) {
      const today = new Date().toISOString().split('T')[0];
      setFormData((prev) => ({ ...prev, targetDate: today }));
    } else if (!formData.useCustomDate) {
      setFormData((prev) => ({ ...prev, targetDate: '' }));
    }
  }, [formData.useCustomDate, formData.targetDate]);

  const handleInputChange = (field: string, value: string | string[] | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    const fileArray = fileList ? Array.from(fileList) : [];
    setFormData((prev) => ({ ...prev, files: fileArray }));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFormData((prev) => ({ ...prev, files: droppedFiles }));
  };

  const removeFile = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index),
    }));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.files.length === 0) {
      newErrors.files = 'Please select at least one file to translate';
    }

    if (formData.targetLocales.length === 0) {
      newErrors.targetLocales = 'Select at least one target locale';
    }

    if (formData.useCustomDate && !formData.targetDate) {
      newErrors.targetDate = 'Target date is required when custom date is enabled';
    }

    // Validate target date is not in the past if custom date is used
    if (formData.useCustomDate && formData.targetDate) {
      const targetDate = new Date(formData.targetDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (targetDate < today) {
        newErrors.targetDate = 'Target date cannot be in the past';
      }
    }

    // Validate file sizes (50MB limit per file)
    const maxFileSize = 50 * 1024 * 1024; // 50MB
    for (const file of formData.files) {
      if (file.size > maxFileSize) {
        newErrors.files = `File "${file.name}" is too large. Maximum size is 50MB.`;
        break;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const formDataPayload = new FormData();

      // Add form data
      formDataPayload.append('source_locale', formData.sourceLocale);
      formData.targetLocales.forEach((locale) => {
        formDataPayload.append('target_locales', locale);
      });

      // Set target date - either custom date or today
      const targetDate = formData.useCustomDate
        ? formData.targetDate
        : new Date().toISOString().split('T')[0];
      formDataPayload.append('target_date', targetDate);

      // Add review flag
      formDataPayload.append('add_review', formData.addReview.toString());

      // Add assigned resource if selected
      if (formData.assignedResourceId) {
        formDataPayload.append('assigned_resource_id', formData.assignedResourceId);
      }

      // Add organization info if available
      if (currentOrganization?.id) {
        formDataPayload.append('organization_id', currentOrganization.id);
      }

      // Add files
      formData.files.forEach((file) => {
        formDataPayload.append('files', file);
      });

      console.log('Submitting translate now request with data:', {
        source_locale: formData.sourceLocale,
        target_locales: formData.targetLocales,
        target_date: targetDate,
        add_review: formData.addReview,
        assigned_resource_id: formData.assignedResourceId,
        files_count: formData.files.length,
      });

      // Submit to translate-now endpoint
      const { buildApiUrl, API_ENDPOINTS } = await import('@/config/api');
      const response = await fetch(buildApiUrl(API_ENDPOINTS.TRANSLATE_NOW), {
        method: 'POST',
        body: formDataPayload,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const raw: unknown = await response.json();
      const result = parseTranslateNowResponse(raw);

      if (result.success) {
        console.log('Translation request submitted successfully:', result);
        // Show success toast
        toast.success({
          title: 'Translation Request Submitted',
          description: 'Your translation request has been processed successfully!',
        });
        // Reset form
        setFormData({
          sourceLocale: 'en-us',
          targetLocales: [],
          files: [],
          useCustomDate: false,
          targetDate: '',
          addReview: false,
          assignedResourceId: '',
        });
      } else {
        throw new Error(result.message || 'Failed to submit translation request');
      }
    } catch (error) {
      console.error('Error submitting translation request:', error);
      toast.error({
        title: 'Translation Request Failed',
        description: 'Failed to submit translation request. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section size='small' className='page__section'>
      <Container size='expand' className='page__container'>
        <div>
          <PageHeader title='Translate Now' divider />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmit(e);
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}
          >
            {/* File Upload */}
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: 'var(--gray-12)',
                }}
              >
                Files to Translate *
              </label>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                style={{
                  border: `2px dashed ${isDragActive ? 'var(--accent-8)' : 'var(--gray-6)'}`,
                  borderRadius: '8px',
                  padding: '24px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: isDragActive ? 'var(--accent-2)' : 'var(--gray-2)',
                  transition: 'all 0.2s ease',
                }}
                onClick={() => document.getElementById('file-input')?.click()}
              >
                <input
                  id='file-input'
                  type='file'
                  multiple
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  accept='.doc,.docx,.pdf,.txt,.rtf,.html,.xml,.xliff,.tmx'
                />

                <IconCloudUpload
                  size={48}
                  style={{
                    color: 'var(--gray-9)',
                    marginBottom: '12px',
                  }}
                />

                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 500,
                    color: 'var(--gray-12)',
                    marginBottom: '4px',
                  }}
                >
                  Drop files here or click to browse
                </div>

                <div
                  style={{
                    fontSize: '14px',
                    color: 'var(--gray-10)',
                  }}
                >
                  Supported formats: DOC, DOCX, PDF, TXT, RTF, HTML, XML, XLIFF, TMX
                </div>
              </div>

              {errors.files && (
                <div
                  style={{
                    color: 'var(--red-11)',
                    fontSize: '14px',
                    marginTop: '4px',
                  }}
                >
                  {errors.files}
                </div>
              )}

              {/* File List */}
              {formData.files.length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      maxHeight: '200px',
                      overflowY: 'auto',
                    }}
                  >
                    {formData.files.map((file, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '12px',
                          background: 'var(--gray-3)',
                          borderRadius: '8px',
                          border: '1px solid var(--gray-6)',
                        }}
                      >
                        <IconFileText size={16} style={{ color: 'var(--gray-9)' }} />
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontSize: '14px',
                              fontWeight: 500,
                              color: 'var(--gray-12)',
                            }}
                          >
                            {file.name}
                          </div>
                          <div
                            style={{
                              fontSize: '12px',
                              color: 'var(--gray-10)',
                            }}
                          >
                            {formatFileSize(file.size)}
                          </div>
                        </div>
                        <button
                          type='button'
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(idx);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '4px',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <IconX size={16} style={{ color: 'var(--gray-9)' }} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Language Selection */}
            <div
              style={{
                display: 'flex',
                gap: '16px',
              }}
            >
              <div style={{ flex: 1 }}>
                <Select
                  label='Source Language'
                  value={formData.sourceLocale}
                  onValueChange={(value: string) => handleInputChange('sourceLocale', value)}
                  options={enhancedLocales}
                  placeholder={nLocalesLoading ? 'Loading locales...' : 'Select source language'}
                  disabled={nLocalesLoading}
                />

                {/* Toggles under source language */}
                <div
                  style={{
                    display: 'flex',
                    gap: '12px',
                    marginTop: '16px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px 16px',
                      background: 'var(--gray-2)',
                      borderRadius: '8px',
                      border: '1px solid var(--gray-6)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Switch
                      checked={formData.addReview}
                      onCheckedChange={(checked) => handleInputChange('addReview', checked)}
                    />
                    <label
                      style={{
                        fontSize: '14px',
                        fontWeight: 500,
                        color: 'var(--gray-12)',
                        cursor: 'pointer',
                      }}
                    >
                      Add review
                    </label>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px 16px',
                      background: 'var(--gray-2)',
                      borderRadius: '8px',
                      border: '1px solid var(--gray-6)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Switch
                      checked={formData.useCustomDate}
                      onCheckedChange={(checked) => handleInputChange('useCustomDate', checked)}
                    />
                    <label
                      style={{
                        fontSize: '14px',
                        fontWeight: 500,
                        color: 'var(--gray-12)',
                        cursor: 'pointer',
                      }}
                    >
                      Custom date
                    </label>
                  </div>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <MultiSelect
                  label='Target Language(s) *'
                  value={formData.targetLocales}
                  onValueChange={(values: string[]) => handleInputChange('targetLocales', values)}
                  options={enhancedLocales}
                  placeholder={nLocalesLoading ? 'Loading locales...' : 'Select target languages'}
                  error={!!errors.targetLocales}
                  errorMessage={errors.targetLocales}
                  disabled={nLocalesLoading}
                />
              </div>
            </div>

            {/* Resource Selector */}
            <div>
              <Select
                label='Assigned Resource (Optional)'
                value={formData.assignedResourceId || 'none'}
                onValueChange={(value: string) =>
                  handleInputChange('assignedResourceId', value === 'none' ? '' : value)
                }
                options={
                  loadingUsers
                    ? [{ value: 'loading', label: 'Loading users...', disabled: true }]
                    : [
                        { value: 'none', label: 'Select a user (optional)' },
                        ...users.map((user) => ({
                          value: user.id.toString(),
                          label: user.name,
                          secondary: user.email,
                        })),
                      ]
                }
                disabled={loadingUsers}
                placeholder='Select resource to assign workflow'
              />
            </div>

            {/* Target Date Field */}
            {formData.useCustomDate && (
              <div>
                <TextField
                  label='Target Date'
                  type='date'
                  value={formData.targetDate}
                  onChange={(e) => handleInputChange('targetDate', e.target.value)}
                  error={!!errors.targetDate}
                  errorMessage={errors.targetDate}
                />
              </div>
            )}

            {/* Submit Button */}
            <Flex justify='end' mt='4'>
              <Button type='submit' variant='contained' color='secondary' loading={loading}>
                Submit Translation Request
              </Button>
            </Flex>
          </form>
        </motion.div>
      </Container>
    </Section>
  );
}
