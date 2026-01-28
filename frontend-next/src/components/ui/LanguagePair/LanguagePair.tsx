'use client';

import { forwardRef } from 'react';
import type { BadgeSize, BadgeVariant } from '@/components/ui';
import { Flex, Text } from '@/components/ui';
import LanguagesCell from '@/components/ui/DataCell/LanguagesCell';
import { LanguageChip } from '@/components/ui/LanguageChip';

export interface LanguagePairProps {
  /** Source locale code */
  source: string;
  /** Target locale code(s) - can be a single string or array of strings */
  target: string | string[];
  /** Size for language chips */
  chipSize?: BadgeSize;
  /** Variant for language chips */
  chipVariant?: BadgeVariant;
  /** Color for language chips */
  chipColor?: 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
  /** Gap between elements */
  gap?: '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
  /** Custom className */
  className?: string;
  /** Custom style */
  style?: React.CSSProperties;
}

/**
 * LanguagePair - Component for displaying language translation pairs
 *
 * Displays a source language chip, an arrow, and one or more target language chips.
 * When target is a single string, shows: LanguageChip(source) → LanguageChip(target)
 * When target is an array, shows: LanguageChip(source) → LanguagesCell(targets)
 *
 * @example
 * ```tsx
 * // Single target
 * <LanguagePair source="en-US" target="fr-FR" />
 *
 * // Multiple targets
 * <LanguagePair source="en-US" target={["fr-FR", "de-DE", "es-ES"]} />
 * ```
 */
export const LanguagePair = forwardRef<HTMLDivElement, LanguagePairProps>(
  (
    {
      source,
      target,
      chipSize = 'small',
      chipVariant = 'surface',
      chipColor = 'default',
      gap = '2',
      className,
      style,
    },
    ref,
  ) => {
    const isMultipleTargets = Array.isArray(target);

    return (
      <Flex ref={ref} align='center' gap={gap} wrap='wrap' className={className} style={style}>
        {/* Source Language */}
        <LanguageChip localeCode={source} size={chipSize} variant={chipVariant} color={chipColor} />

        {/* Arrow */}
        <Text
          size='2xsmall'
          weight='bold'
          color='gray'
          style={{
            fontSize: '0.7rem',
            userSelect: 'none',
          }}
        >
          →
        </Text>

        {/* Target Language(s) */}
        {isMultipleTargets ? (
          <LanguagesCell
            value={target}
            chipSize={
              chipSize === 'large' || chipSize === 'medium'
                ? 'medium'
                : chipSize === 'small'
                  ? 'small'
                  : 'xsmall'
            }
            maxVisible={10}
          />
        ) : (
          <LanguageChip
            localeCode={target}
            size={chipSize}
            variant={chipVariant}
            color={chipColor}
          />
        )}
      </Flex>
    );
  },
);

LanguagePair.displayName = 'LanguagePair';
