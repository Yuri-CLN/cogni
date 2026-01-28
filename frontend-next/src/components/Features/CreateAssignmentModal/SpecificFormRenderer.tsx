'use client';

import React from 'react';
import {
  BackwardReviewForm,
  BackwardsResolutionForm,
  BackwardTranslationForm,
  DataETLForm,
  DocumentParsingForm,
  ReconciliationForm,
  ReviewForm,
  TranslationForm,
} from '../AssignmentForms';
import type { SelectOption } from '@/components/ui';
import type { Assignment, CommentAttachment } from '@/types/AppData';

interface SpecificFormRendererProps {
  assignmentType: string;
  projectId: string;
  fileOptions: SelectOption[];
  loadingFiles: boolean;
  localeOptions: SelectOption[];
  nLocalesLoading: boolean;
  loadingAssignments: boolean;
  assignments: Assignment[];
  parsingFormData: { inputFileReference: string; sourceLocale: string };
  translationFormData: { sourceAssignmentId: string; targetLocale: string };
  reviewFormData: { sourceAssignmentId: string; targetLocale: string };
  reconciliationFormData: {
    parsingAssignmentId: string;
    targetLocale: string;
    selectedTranslations: string[];
  };
  dataETLFormData: { selectedFiles: string[] };
  backwardsResolutionFormData: {
    parsingAssignmentId: string;
    targetLocale: string;
    selectedTranslations: string[];
  };
  backwardTranslationFormData: { backwardResolutionId: string };
  backwardReviewFormData: { backwardResolutionId: string };
  allRelevantAttachments: CommentAttachment[];
  projectsCache?: {
    projects?: Array<{
      id: string;
      translate?: string[];
      parameters?: {
        files_to_translate?: Array<{
          id: number;
          file_name: string;
          source_language?: string;
        }>;
      };
    }>;
  };
  onParsingFormChange: (data: { inputFileReference: string; sourceLocale: string }) => void;
  onTranslationFormChange: (data: { sourceAssignmentId: string; targetLocale: string }) => void;
  onReviewFormChange: (data: Record<string, unknown>) => void;
  onReconciliationFormChange: (data: Record<string, unknown>) => void;
  onDataETLFormChange: (data: Record<string, unknown>) => void;
  onBackwardsResolutionFormChange: (data: Record<string, unknown>) => void;
  onBackwardTranslationFormChange: (data: Record<string, unknown>) => void;
  onBackwardReviewFormChange: (data: Record<string, unknown>) => void;
  onFormSubmit: (data: Record<string, unknown>) => void;
  onCancel: () => void;
}

export const SpecificFormRenderer: React.FC<SpecificFormRendererProps> = ({
  assignmentType,
  projectId,
  fileOptions,
  loadingFiles,
  localeOptions,
  nLocalesLoading,
  loadingAssignments,
  assignments,
  parsingFormData,
  translationFormData,
  reviewFormData,
  reconciliationFormData,
  dataETLFormData,
  backwardsResolutionFormData,
  backwardTranslationFormData,
  backwardReviewFormData,
  allRelevantAttachments,
  projectsCache,
  onParsingFormChange,
  onTranslationFormChange,
  onReviewFormChange,
  onReconciliationFormChange,
  onDataETLFormChange,
  onBackwardsResolutionFormChange,
  onBackwardTranslationFormChange,
  onBackwardReviewFormChange,
  onFormSubmit,
  onCancel,
}) => {
  switch (assignmentType) {
    case 'assignment_document_parsing': {
      const project = projectsCache?.projects?.find((p) => p.id === projectId);
      const projectTargetLanguages = project?.translate || [];
      const projectFilesToTranslate: Array<{
        id: number;
        file_name: string;
        source_language?: string;
      }> =
        (project?.parameters?.files_to_translate?.map((file) => ({
          id: file.id,
          file_name: file.file_name,
          source_language: file.source_language,
        })) as Array<{ id: number; file_name: string; source_language?: string }>) || [];

      console.log('SpecificFormRenderer allRelevantAttachments: ', allRelevantAttachments);
      console.log('SpecificFormRenderer fileOptions: ', fileOptions);
      console.log('SpecificFormRenderer projectFilesToTranslate: ', projectFilesToTranslate);

      return (
        <DocumentParsingForm
          fileOptions={fileOptions}
          loadingFiles={loadingFiles}
          projectTargetLanguages={projectTargetLanguages}
          projectFilesToTranslate={projectFilesToTranslate}
          allRelevantAttachments={allRelevantAttachments}
          value={parsingFormData}
          onChange={onParsingFormChange}
          onSubmit={onFormSubmit}
          onCancel={onCancel}
        />
      );
    }
    case 'assignment_translation': {
      const translationProject = projectsCache?.projects?.find((p) => p.id === projectId);
      const translationProjectTargetLanguages = translationProject?.translate || [];

      return (
        <TranslationForm
          assignments={
            assignments as unknown as Parameters<typeof TranslationForm>[0]['assignments']
          }
          localeOptions={localeOptions}
          loadingAssignments={loadingAssignments}
          nLocalesLoading={nLocalesLoading}
          projectTargetLanguages={translationProjectTargetLanguages}
          value={translationFormData}
          onChange={onTranslationFormChange}
          onSubmit={onFormSubmit}
          onCancel={onCancel}
        />
      );
    }
    case 'assignment_translation_review':
      return (
        <ReviewForm
          assignments={assignments as unknown as Parameters<typeof ReviewForm>[0]['assignments']}
          loadingAssignments={loadingAssignments}
          value={reviewFormData}
          onChange={onReviewFormChange}
          onSubmit={onFormSubmit}
          onCancel={onCancel}
        />
      );
    case 'assignment_translation_reconciliation': {
      const reconciliationProject = projectsCache?.projects?.find((p) => p.id === projectId);
      const reconciliationProjectTargetLanguages = reconciliationProject?.translate || [];

      return (
        <ReconciliationForm
          assignments={
            assignments as unknown as Parameters<typeof ReconciliationForm>[0]['assignments']
          }
          loadingAssignments={loadingAssignments}
          localeOptions={localeOptions}
          nLocalesLoading={nLocalesLoading}
          projectTargetLanguages={reconciliationProjectTargetLanguages}
          value={reconciliationFormData}
          onChange={onReconciliationFormChange}
          onSubmit={onFormSubmit}
          onCancel={onCancel}
        />
      );
    }
    case 'assignment_data_etl': {
      const etlProject = projectsCache?.projects?.find((p) => p.id === projectId);
      const etlProjectTargetLanguages = etlProject?.translate || [];

      return (
        <DataETLForm
          allRelevantAttachments={allRelevantAttachments}
          loadingFiles={loadingFiles}
          localeOptions={localeOptions}
          nLocalesLoading={nLocalesLoading}
          projectTargetLanguages={etlProjectTargetLanguages}
          projectId={projectId}
          value={dataETLFormData}
          onChange={onDataETLFormChange}
          onSubmit={onFormSubmit}
          onCancel={onCancel}
        />
      );
    }
    case 'assignment_backward_resolution': {
      const backwardsResolutionProject = projectsCache?.projects?.find((p) => p.id === projectId);
      const backwardsResolutionProjectTargetLanguages = backwardsResolutionProject?.translate || [];

      return (
        <BackwardsResolutionForm
          assignments={
            assignments as unknown as Parameters<typeof BackwardsResolutionForm>[0]['assignments']
          }
          loadingAssignments={loadingAssignments}
          localeOptions={localeOptions}
          nLocalesLoading={nLocalesLoading}
          projectTargetLanguages={backwardsResolutionProjectTargetLanguages}
          value={backwardsResolutionFormData}
          onChange={onBackwardsResolutionFormChange}
          onSubmit={onFormSubmit}
          onCancel={onCancel}
        />
      );
    }
    case 'assignment_backward_translation':
      return (
        <BackwardTranslationForm
          assignments={
            assignments as unknown as Parameters<typeof BackwardTranslationForm>[0]['assignments']
          }
          loadingAssignments={loadingAssignments}
          value={backwardTranslationFormData}
          onChange={onBackwardTranslationFormChange}
          onSubmit={onFormSubmit}
          onCancel={onCancel}
        />
      );
    case 'assignment_backward_review':
      return (
        <BackwardReviewForm
          assignments={
            assignments as unknown as Parameters<typeof BackwardReviewForm>[0]['assignments']
          }
          loadingAssignments={loadingAssignments}
          value={backwardReviewFormData}
          onChange={onBackwardReviewFormChange}
          onSubmit={onFormSubmit}
          onCancel={onCancel}
        />
      );
    default: {
      const defaultProject = projectsCache?.projects?.find((p) => p.id === projectId);
      const defaultProjectTargetLanguages = defaultProject?.translate || [];
      const defaultProjectFilesToTranslate: Array<{
        id: number;
        file_name: string;
        source_language?: string;
      }> =
        (defaultProject?.parameters?.files_to_translate?.map((file) => ({
          id: file.id,
          file_name: file.file_name,
          source_language: file.source_language,
        })) as Array<{ id: number; file_name: string; source_language?: string }>) || [];

      return (
        <DocumentParsingForm
          fileOptions={fileOptions}
          loadingFiles={loadingFiles}
          projectTargetLanguages={defaultProjectTargetLanguages}
          projectFilesToTranslate={defaultProjectFilesToTranslate}
          value={parsingFormData}
          onChange={onParsingFormChange}
          onSubmit={onFormSubmit}
          onCancel={onCancel}
        />
      );
    }
  }
};
