'use client';

import { IconFiles } from '@tabler/icons-react';
import { FilesToTranslateList } from '@/app/review-bids/_components/FilesToTranslateList';
import { Card, CardContent, CardHeader } from '@/components/ui';
import type { IBidFileDetails, IBidPlaceholderDetails } from '@/types/bidTypes';

interface SummaryFilesListProps {
  files: IBidFileDetails[];
  placeholders: IBidPlaceholderDetails[];
}

export const SummaryFilesList = ({ files, placeholders }: SummaryFilesListProps) => {
  if (files.length === 0 && placeholders.length === 0) {
    return null;
  }

  return (
    <Card size='small' variant='contained' color='secondary' mt='4' style={{ flexGrow: 0 }}>
      <CardHeader
        divider
        cardTitle={`Files & Methods (${files.length + placeholders.length})`}
        startSlot={<IconFiles />}
        align='center'
      />
      <CardContent>
        <FilesToTranslateList
          files={[
            ...files.map((file) => ({
              filename: file.name,
              word_count: Number(file.word_count) || 0,
              content_type: file.content_type,
              source_language: file.source_language,
              translation_methodology: file.translation_methodology,
              is_placeholder: false,
              extension: file.name.split('.').pop(),
            })),
            ...placeholders.map((placeholder) => ({
              filename: placeholder.name,
              word_count: Number(placeholder.word_count) || 0,
              content_type: placeholder.content_type,
              source_language: placeholder.source_language,
              translation_methodology: placeholder.translation_methodology,
              is_placeholder: true,
              extension: placeholder.extension,
            })),
          ]}
          collapse={{ initialCount: 5 }}
        />
      </CardContent>
    </Card>
  );
};
