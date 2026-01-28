import React, { type ReactNode } from 'react';
import { Text, type TextSize } from '@/components/ui';

export interface LocaleLabelProps {
  langName: string;
  countryName?: string | null;
  scriptName?: string | null;
  localeCode: string;
  /**
   * Prefix applied to the locale code segment.
   * Example: '- ' for custom locales to match current UI behavior.
   */
  codePrefix?: string;
  /**
   * Controls text colors for segments when used inside a chip.
   * - 'inherit': do not force any colors (best for tooltip content)
   * - 'chipPreset': match the previous preset chip behavior (script secondary, code primary)
   */
  variant?: 'inherit' | 'chipPreset';
  size?: TextSize;
}

export function LocaleLabel({
  langName,
  countryName,
  scriptName,
  localeCode,
  codePrefix = '',
  variant = 'inherit',
  size = 'inherit',
}: LocaleLabelProps): ReactNode {
  const scriptColor = variant === 'chipPreset' ? 'textSecondary' : 'inherit';
  const codeColor = variant === 'chipPreset' ? 'textPrimary' : 'inherit';

  return (
    <>
      <Text as='span' size={size} className='language-chip__language'>
        {langName}
      </Text>
      {countryName && (
        <>
          {' '}
          <Text as='span' size={size} className='language-chip__country'>
            ( {countryName} )
          </Text>
        </>
      )}
      {scriptName && (
        <>
          <Text as='span' ml='1' size={size} color={scriptColor} className='language-chip__script'>
            [ {scriptName} ]
          </Text>
        </>
      )}{' '}
      <Text as='span' size={size} color={codeColor} className='language-chip__code'>
        {codePrefix}
        {localeCode}
      </Text>
    </>
  );
}
