'use client';

import { IconClock, IconLanguage, IconTypography } from '@tabler/icons-react';
import { type FC, useState } from 'react';
import { getFileInfoFromExtension } from '@/components/ui/FileFormatIcon/FileFormatIcon';
import {
  Badge,
  Button,
  Card,
  CardContent,
  DataCell,
  FileFormatIcon,
  Flex,
  LanguageChip,
  ListItem,
  MethodologyBadge,
  StatusChip,
  Tooltip,
} from '@/components/ui';

export interface FileToTranslateItem {
  filename: string;
  word_count?: number;
  content_type?: string;
  source_language?: string;
  translation_methodology?:
    | string
    | {
        code?: string;
        name?: string;
        customComponents?: unknown;
      };
  is_placeholder?: boolean;
  extension?: string;
}

interface FilesToTranslateListProps {
  files: FileToTranslateItem[];
  collapse?: {
    initialCount: number;
  };
}

export const FilesToTranslateList: FC<FilesToTranslateListProps> = ({ files, collapse }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!files.length) return null;

  const shouldCollapse = collapse && files.length > collapse.initialCount;
  const displayCount = shouldCollapse && !isExpanded ? collapse.initialCount : files.length;
  const displayedFiles = files.slice(0, displayCount);

  return (
    <Flex direction='column' gap='2'>
      <CardContent gap='2'>
        {displayedFiles.map((file, i) => {
          // For placeholders, use the extension field; for regular files, parse from filename
          const extension =
            (file.extension && typeof file.extension === 'string'
              ? file.extension
              : file.filename.split('.').pop()) || '';
          const fileInfo = getFileInfoFromExtension(extension);

          return (
            <Card
              key={i}
              asChild
              variant={file.is_placeholder ? 'dashed' : 'contained'}
              color={file.is_placeholder ? 'primary' : 'secondary'}
              size='xsmall'
              style={{
                '--card-border-radius': 'var(--radius-3)',
                '--list-item-padding-y': 'var(--space-2)',
                gap: 'var(--space-4)',
              }}
            >
              <ListItem
                disableHoverEffect
                startIcon={
                  <FileFormatIcon
                    format={fileInfo?.format}
                    color={fileInfo?.color}
                    fileName={file.filename}
                    size='small'
                  />
                }
                primary={
                  <>
                    <div style={{ minWidth: 0, overflow: 'hidden' }}>
                      <DataCell
                        type='fileName'
                        value={file.filename}
                        showIcon={false}
                        size='2xsmall'
                        truncate
                        endSlot={
                          file.is_placeholder && (
                            <Tooltip content='File Placeholder - to be uploaded later'>
                              <Badge
                                size='xsmall'
                                color='info'
                                variant='dashed'
                                ml='2'
                                startIcon={<IconClock />}
                              >
                                Placeholder
                              </Badge>
                            </Tooltip>
                          )
                        }
                      />
                    </div>
                  </>
                }
                secondary={
                  <Flex gap='4' direction='column'>
                    <Flex gap='4'>
                      <StatusChip
                        size='xsmall'
                        variant='ghost'
                        color='default'
                        status={file.content_type ?? ''}
                        entityType='content_type'
                        startIcon={false}
                      />
                      <LanguageChip
                        variant='ghost'
                        startIcon={<IconLanguage />}
                        size='xsmall'
                        localeCode={file.source_language || ''}
                      />
                      <Badge
                        size='xsmall'
                        variant='ghost'
                        color='default'
                        startIcon={<IconTypography />}
                      >
                        {file.word_count?.toLocaleString() || 0} words
                      </Badge>
                    </Flex>
                  </Flex>
                }
                endIcon={
                  <MethodologyBadge
                    methodology={
                      typeof file.translation_methodology === 'string'
                        ? file.translation_methodology
                        : file.translation_methodology?.code ||
                          file.translation_methodology?.name ||
                          'Unknown'
                    }
                    size='xsmall'
                    showTooltip={true}
                    showComponents={true}
                    customComponents={(() => {
                      const cc =
                        typeof file.translation_methodology === 'object'
                          ? file.translation_methodology?.customComponents
                          : undefined;

                      const isRecord = (v: unknown): v is Record<string, unknown> =>
                        v !== null && typeof v === 'object' && !Array.isArray(v);

                      const isCMC = (
                        v: unknown,
                      ): v is import('@/components/Shared/FileUpload/types').CustomMethodologyComponents => {
                        if (!isRecord(v)) return false;
                        return (
                          typeof v.forward === 'number' &&
                          typeof v.backwards === 'number' &&
                          typeof v.review === 'boolean' &&
                          typeof v.reconciliation === 'boolean' &&
                          typeof v.resolution === 'boolean' &&
                          typeof v.certificate === 'boolean'
                        );
                      };

                      return isCMC(cc) ? cc : undefined;
                    })()}
                  />
                }
              />
            </Card>
          );
        })}
      </CardContent>

      {/* Show More / Show Less Button */}
      {shouldCollapse && (
        <Flex justify='center' mt='2'>
          <Button variant='ghost' size='small' onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? 'Show less' : `Show all (${files.length})`}
          </Button>
        </Flex>
      )}
    </Flex>
  );
};
