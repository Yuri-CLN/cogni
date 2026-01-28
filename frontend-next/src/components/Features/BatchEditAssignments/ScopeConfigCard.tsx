'use client';

import { IconChevronDown, IconChevronUp, IconLanguage } from '@tabler/icons-react';
import React from 'react';
import { Button, Card, CardHeader, Flex, LanguageMultiSelect, MultiSelect } from '@/components/ui';

interface ScopeConfigCardProps {
  collapsed: boolean;
  onToggle: () => void;
  selectedLanguages: string[];
  onLanguagesChange: (languages: string[]) => void;
  selectedFiles: number[];
  onFilesChange: (files: number[]) => void;
  languageOptions: Array<{ value: string; label: string }>;
  fileOptions: Array<{ value: string; label: string }>;
  loadingLocales: boolean;
}

export const ScopeConfigCard: React.FC<ScopeConfigCardProps> = ({
  collapsed,
  onToggle,
  selectedLanguages,
  onLanguagesChange,
  selectedFiles,
  onFilesChange,
  languageOptions,
  fileOptions,
  loadingLocales,
}) => {
  return (
    <Card isPanel variant='contained' style={{ flexGrow: 0, flexShrink: 0 }} size='small'>
      <CardHeader
        startSlot={<IconLanguage />}
        cardTitle='Scope'
        endSlot={
          <Button isIconOnly onClick={onToggle} variant='ghost' size='small'>
            {collapsed ? <IconChevronDown size={16} /> : <IconChevronUp size={16} />}
          </Button>
        }
        onClick={onToggle}
        style={{ cursor: 'pointer' }}
      />

      {!collapsed && (
        <Flex direction='column' gap='3'>
          {/* Language Multi-Select */}
          <LanguageMultiSelect
            label='Select Languages'
            value={selectedLanguages}
            onValueChange={onLanguagesChange}
            size='small'
            locales={languageOptions.map((opt) => ({
              value: opt.value,
              label: opt.label,
              code: opt.value, // Use `value` as `code` for LanguageChip
            }))}
            placeholder={loadingLocales ? 'Loading locales...' : 'Select languages...'}
            autoLoad={false}
            showBadges={true}
          />

          {/* File Multi-Select */}
          <MultiSelect
            label='Select Files'
            value={selectedFiles.map((f) => f.toString())}
            onValueChange={(values) => onFilesChange(values.map((v) => parseInt(v)))}
            size='small'
            options={fileOptions}
            placeholder='Select files...'
          />
        </Flex>
      )}
    </Card>
  );
};
