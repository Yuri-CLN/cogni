'use client';

import { IconX } from '@tabler/icons-react';
import React, { useEffect, useState } from 'react';
import { Button } from './Button/Button';
import { Dialog } from './Dialog/Dialog';
import type { SelectOption } from './Select/Select';
import { MultiSelect, Select } from './Select/Select';
import { Text, TextArea, TextField } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import type { CommentAttachment } from '@/types/AppData';
import { getEnhancedLocaleOptions } from '@/utils/localeUtils';

interface CreateProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProjectCreated?: () => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  open,
  onOpenChange,
  onProjectCreated,
}) => {
  const { createProject, currentOrganization, nLocales, nLocalesLoading, loadNLocales, data } =
    useAppData();
  const [loading, setLoading] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    sourceLanguage: 'en',
    targetLanguages: ['uk', 'ru'] as string[],
    projectType: 'standard' as 'standard' | 'parsing',
    selectedFiles: [] as string[], // For parsing projects
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Trigger animations when modal opens
  useEffect(() => {
    if (open) {
      setIsAnimated(false);
      const timer = setTimeout(() => {
        setIsAnimated(true);
      }, 150);
      return () => clearTimeout(timer);
    } else {
      setIsAnimated(false);
    }
    return undefined;
  }, [open]);

  // Fetch nLocales when modal opens
  useEffect(() => {
    if (open && nLocales.length === 0 && !nLocalesLoading) {
      console.log('🌍 CreateProjectModal: Loading nLocales as fallback');
      loadNLocales();
    }
  }, [open, nLocales.length, nLocalesLoading, loadNLocales]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };

    if (open) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [open, onOpenChange]);

  // Enhanced locale options with native names
  const enhancedLocales = getEnhancedLocaleOptions(nLocales);

  // Files available for project creation from assignments cache
  const availableFiles: CommentAttachment[] = React.useMemo(() => {
    const allAttachments: CommentAttachment[] = [];
    const assignmentsCache = data.assignmentsCache?.assignments || {};

    // Iterate through all projects in assignments cache
    Object.values(assignmentsCache).forEach((projectCache) => {
      const communications = projectCache.response?.communications;
      if (communications?.groups) {
        // Flatten attachments from all groups and comments
        communications.groups.forEach((group) => {
          group.comments.forEach((comment) => {
            if (comment.attachments) {
              allAttachments.push(...comment.attachments);
            }
          });
        });
      }
    });

    // Remove duplicates based on attachment ID
    const uniqueAttachments = allAttachments.filter(
      (attachment, index, arr) => arr.findIndex((a) => a.id === attachment.id) === index,
    );

    return uniqueAttachments;
  }, [data.assignmentsCache]);

  // File options for dropdown
  const fileOptions: SelectOption[] = availableFiles.map((attachment) => ({
    value: attachment.id.toString(),
    label: attachment.file_name,
  }));

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Study or Project Name is required';
    }

    if (!formData.code.trim()) {
      newErrors.code = 'Project Code is required';
    }

    if (formData.targetLanguages.length === 0) {
      newErrors.targetLanguages = 'At least one target language must be selected';
    }

    if (formData.projectType === 'parsing' && formData.selectedFiles.length === 0) {
      newErrors.selectedFiles = 'At least one file must be selected for parsing projects';
    }

    if (!currentOrganization) {
      newErrors.general = 'Please select an organization before creating a project';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      // Get selected file names for parsing projects
      const selectedFileNames =
        formData.projectType === 'parsing'
          ? availableFiles
              .filter((att: CommentAttachment) =>
                formData.selectedFiles.includes(att.id.toString()),
              )
              .map((att: CommentAttachment) => att.file_name)
          : [];

      const projectData = {
        organizationId: currentOrganization!.id,
        name: formData.name.trim(),
        description: formData.description.trim() || '',
        status: 'TODO' as const,
        filesCount: formData.projectType === 'parsing' ? selectedFileNames.length : 0,
        lastChange: new Date().toISOString(),
        translate: formData.targetLanguages,
        documentsToTranslate: formData.projectType === 'parsing' ? selectedFileNames : [],
        referenceDocuments: [],
        filesToTranslateCount: formData.projectType === 'parsing' ? selectedFileNames.length : 0,
        referenceFilesCount: 0,
      };

      const newProject = await createProject(projectData);

      if (newProject) {
        setFormData({
          name: '',
          code: '',
          description: '',
          sourceLanguage: 'en',
          targetLanguages: ['uk', 'ru'],
          projectType: 'standard',
          selectedFiles: [],
        });
        setErrors({});
        onOpenChange(false);
        onProjectCreated?.();
      } else {
        setErrors({ general: 'Failed to create project. Please try again.' });
      }
    } catch (error) {
      console.error('Error creating project:', error);
      setErrors({ general: 'Failed to create project. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      sourceLanguage: 'en',
      targetLanguages: ['uk', 'ru'],
      projectType: 'standard',
      selectedFiles: [],
    });
    setErrors({});
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Content size='medium' className='create-project-modal'>
        <div
          className={`create-project-modal__header ${isAnimated ? 'create-project-modal__header--animated' : 'create-project-modal__header--initial'}`}
        >
          <Dialog.Title>Create project</Dialog.Title>
          <Dialog.Close>
            <Button variant='ghost' size='small' isIconOnly className='create-project-modal__close'>
              <IconX />
            </Button>
          </Dialog.Close>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit(e);
          }}
          className='create-project-modal__form'
        >
          {errors.general && (
            <div className='create-project-modal__error'>
              <Text size='2' color='error'>
                {errors.general}
              </Text>
            </div>
          )}

          <div
            className={`create-project-modal__field create-project-modal__field--delay-1 ${isAnimated ? 'create-project-modal__field--animated' : 'create-project-modal__field--initial'}`}
          >
            <TextField
              label='Study or Project Name'
              placeholder=''
              required
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              error={!!errors.name}
              errorMessage={errors.name}
            />
          </div>

          <div
            className={`create-project-modal__field create-project-modal__field--delay-2 ${isAnimated ? 'create-project-modal__field--animated' : 'create-project-modal__field--initial'}`}
          >
            <TextField
              label='Project Code'
              placeholder=''
              required
              value={formData.code}
              onChange={(e) => handleInputChange('code', e.target.value)}
              error={!!errors.code}
              errorMessage={errors.code}
            />
            <p className='create-project-modal__help-text'>
              A unique identifier assigned to each project for tracking and management purposes.
            </p>
          </div>

          <div
            className={`create-project-modal__field create-project-modal__field--delay-3 ${isAnimated ? 'create-project-modal__field--animated' : 'create-project-modal__field--initial'}`}
          >
            <TextArea
              label='Description (optional)'
              placeholder=''
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={4}
            />
          </div>

          <div
            className={`create-project-modal__field create-project-modal__field--delay-4 ${isAnimated ? 'create-project-modal__field--animated' : 'create-project-modal__field--initial'}`}
          >
            <Select
              label='Project Type'
              value={formData.projectType}
              onValueChange={(value: string) => handleInputChange('projectType', value)}
              options={[
                { value: 'standard', label: 'Standard Project' },
                { value: 'parsing', label: 'Parsing Project' },
              ]}
              placeholder='Select project type'
              helpText='Choose whether this is a standard project or a parsing project'
            />
          </div>

          {formData.projectType === 'parsing' && (
            <div
              className={`create-project-modal__field create-project-modal__field--delay-4-5 ${isAnimated ? 'create-project-modal__field--animated' : 'create-project-modal__field--initial'}`}
            >
              <MultiSelect
                label='Files to Parse'
                value={formData.selectedFiles}
                onValueChange={(values: string[]) =>
                  setFormData((prev) => ({ ...prev, selectedFiles: values }))
                }
                options={fileOptions}
                placeholder={
                  fileOptions.length === 0 ? 'No files available' : 'Select files to parse'
                }
                helpText='Select the files you want to parse from the available attachments'
                error={!!errors.selectedFiles}
                errorMessage={errors.selectedFiles}
                disabled={fileOptions.length === 0}
              />
            </div>
          )}

          <div
            className={`create-project-modal__field create-project-modal__field--delay-5 ${isAnimated ? 'create-project-modal__field--animated' : 'create-project-modal__field--initial'}`}
          >
            <Select
              label='Source Language'
              value={formData.sourceLanguage}
              onValueChange={(value: string) => handleInputChange('sourceLanguage', value)}
              options={enhancedLocales}
              placeholder={nLocalesLoading ? 'Loading locales...' : 'Select source language'}
              helpText='Please specify a therapeutic area(s) applicable to this project'
              disabled={nLocalesLoading}
            />
          </div>

          <div
            className={`create-project-modal__field create-project-modal__field--delay-6 ${isAnimated ? 'create-project-modal__field--animated' : 'create-project-modal__field--initial'}`}
          >
            <MultiSelect
              label='Target Language(s) (optional)'
              value={formData.targetLanguages}
              onValueChange={(values: string[]) =>
                setFormData((prev) => ({ ...prev, targetLanguages: values }))
              }
              options={enhancedLocales}
              placeholder={
                nLocalesLoading
                  ? 'Loading locales...'
                  : 'Select the language or languages you want to target for your content'
              }
              helpText='Select the language or languages you want to target for your content.'
              error={!!errors.targetLanguages}
              errorMessage={errors.targetLanguages}
              disabled={nLocalesLoading}
            />
          </div>

          {currentOrganization && (
            <div
              className={`create-project-modal__field create-project-modal__field--delay-7 ${isAnimated ? 'create-project-modal__field--animated' : 'create-project-modal__field--initial'}`}
            >
              <div
                style={{
                  padding: '12px',
                  backgroundColor: 'var(--gray-3)',
                  borderRadius: '8px',
                  border: '1px solid var(--gray-6)',
                }}
              >
                <p style={{ fontSize: '0.875rem', fontWeight: 500, margin: '0 0 4px 0' }}>
                  Organization
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-11)', margin: 0 }}>
                  {currentOrganization.name}
                </p>
              </div>
            </div>
          )}

          <div
            className={`create-project-modal__actions ${isAnimated ? 'create-project-modal__actions--animated' : 'create-project-modal__actions--initial'}`}
          >
            <Button type='button' variant='outlined' onClick={handleCancel} disabled={loading}>
              Cancel
            </Button>
            <Button type='submit' variant='contained' color='secondary' loading={loading}>
              Create project
            </Button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  );
};
