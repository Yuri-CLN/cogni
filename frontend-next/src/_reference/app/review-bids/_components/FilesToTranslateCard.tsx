'use client';

import type { FC } from 'react';
import { FilesToTranslateList, type FileToTranslateItem } from './FilesToTranslateList';
import type { IProjectRequest } from '@/app/review-bids/_types';
import { Card, CardHeader } from '@/components/ui';

interface FilesToTranslateCardProps {
  projectRequest: IProjectRequest;
}

export const FilesToTranslateCard: FC<FilesToTranslateCardProps> = ({ projectRequest }) => {
  const files = projectRequest.parameters?.files_to_translate || [];
  if (!files.length) return null;

  // Map files to FileToTranslateItem format
  const mappedFiles: FileToTranslateItem[] = files.map((file) => ({
    filename: file.filename,
    word_count: file.word_count,
    content_type: file.content_type,
    source_language: file.source_language,
    translation_methodology: file.translation_methodology,
    is_placeholder: file.is_placeholder,
    extension:
      'extension' in file && typeof file.extension === 'string' ? file.extension : undefined,
  }));

  return (
    <Card
      className='review-bid-page__card'
      isPanel
      size='none'
      gap='4'
      style={{ display: 'flex', gap: 'var(--space-2)' }}
    >
      <CardHeader
        cardTitle={`Files to Translate (${files.length}):`}
        align='center'
        size='xsmall'
        style={{ marginBottom: 'var(--space-4) !important' }}
      />

      <FilesToTranslateList files={mappedFiles} />
    </Card>
  );
};
