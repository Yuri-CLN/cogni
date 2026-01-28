'use client';

import { IconWorld } from '@tabler/icons-react';
import React from 'react';
import {
  Badge,
  type BadgeColor,
  type BadgeVariant,
  Flex,
  HoverCardContent,
  HoverCardRoot,
  HoverCardTrigger,
  Skeleton,
  Text,
} from '@/components/ui';
import { LanguageChip } from '@/components/ui/LanguageChip';

interface LanguagesCellProps {
  value?: unknown;
  maxVisible?: number;
  chipSize?: 'xsmall' | 'small' | 'medium';
  variant?: BadgeVariant | string;
  color?: BadgeColor | string;
  showIcon?: boolean;
  render?: () => React.ReactNode;
}

function LanguagesCell({
  value,
  maxVisible = 2,
  chipSize = 'xsmall',
  variant = 'surface',
  color,
  showIcon = false,
  render,
}: LanguagesCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  // Handle array of languages (strings or objects with code/name)
  let languages: Array<string | { code: string; name?: string }> = [];
  if (Array.isArray(value)) {
    languages = value.filter(
      (item): item is string | { code: string; name?: string } =>
        typeof item === 'string' || (typeof item === 'object' && item !== null && 'code' in item),
    );
  } else if (typeof value === 'string') {
    languages = [value];
  } else if (value && typeof value === 'object' && 'code' in value) {
    languages = [value as { code: string; name?: string }];
  }

  if (languages.length === 0) {
    return (
      <Text size='2xsmall' color='gray' className='data-cell__languages'>
        —
      </Text>
    );
  }

  const visibleLanguages = languages.slice(0, maxVisible);
  const remainingCount = languages.length - maxVisible;

  const getLocaleCode = (lang: string | { code: string; name?: string }): string => {
    if (typeof lang === 'string') {
      return lang;
    }
    return lang.code;
  };

  const safeVariant: BadgeVariant =
    typeof variant === 'string' &&
    (['contained', 'soft', 'surface', 'outlined', 'dashed', 'ghost', 'solid'] as const).includes(
      variant as BadgeVariant,
    )
      ? (variant as BadgeVariant)
      : 'outlined';

  const safeColor: BadgeColor | undefined = color === undefined ? undefined : (color as BadgeColor);

  const languagesContent = (
    <Flex gap='1' wrap='wrap' align='center' className='data-cell__languages'>
      {visibleLanguages.map((lang, index) => {
        const localeCode = getLocaleCode(lang);
        return (
          <LanguageChip
            // variant={safeVariant}
            color={safeColor}
            key={index}
            localeCode={localeCode}
            size={chipSize}
            showTooltip={true}
            // customLocaleVariant='dashed'
          />
        );
      })}
      {remainingCount > 0 && (
        <HoverCardRoot>
          <HoverCardTrigger>
            <Badge
              variant={safeVariant}
              color='primary'
              size={chipSize}
              style={{ cursor: 'pointer' }}
            >
              +{remainingCount}
            </Badge>
          </HoverCardTrigger>
          <HoverCardContent size='2'>
            <Flex direction='column' gap='2'>
              <Text size='3xsmall' weight='medium'>
                All languages ({languages.length})
              </Text>
              <Flex
                gap='1'
                wrap='wrap'
                direction='column'
                style={{ alignItems: 'flex-start !important' }}
                className='languages-grid'
              >
                {languages.map((lang, index) => {
                  const localeCode = getLocaleCode(lang);
                  return (
                    <LanguageChip
                      extended
                      key={index}
                      localeCode={localeCode}
                      size={chipSize}
                      // variant={safeVariant}
                      color={safeColor}
                      showTooltip={true}
                      // customLocaleVariant='dashed'
                    />
                  );
                })}
              </Flex>
            </Flex>
          </HoverCardContent>
        </HoverCardRoot>
      )}
    </Flex>
  );

  if (showIcon) {
    return (
      <Flex align='center' gap='1' className='data-cell__languages'>
        <IconWorld size={12} style={{ color: 'var(--gray-9)' }} />
        {languagesContent}
      </Flex>
    );
  }

  return languagesContent;
}

export function LanguagesCellSkeleton() {
  return (
    <Flex gap='1' wrap='wrap'>
      <Skeleton style={{ width: '40px', height: '20px', borderRadius: '4px' }} />
      <Skeleton style={{ width: '40px', height: '20px', borderRadius: '4px' }} />
      <Skeleton style={{ width: '40px', height: '20px', borderRadius: '4px' }} />
    </Flex>
  );
}

export default LanguagesCell;
