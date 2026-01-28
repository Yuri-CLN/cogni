import React, { type ReactNode } from 'react';
import { IconSparkles } from '@tabler/icons-react';
import { COUNTRIES, LANGUAGES, PRESET_LOCALES, SCRIPTS } from '@/config/common';
import { LocaleLabel } from './LocaleLabel';

export function getLocaleTooltipContent(localeCode: string): ReactNode {
  if (!localeCode || typeof localeCode !== 'string') return null;

  const presetLocale = PRESET_LOCALES[localeCode as keyof typeof PRESET_LOCALES];
  const isCustomLocale = !presetLocale;

  if (presetLocale) {
    const langName =
      LANGUAGES[presetLocale.language as keyof typeof LANGUAGES] || presetLocale.language;
    const countryName =
      COUNTRIES[presetLocale.country as keyof typeof COUNTRIES] || presetLocale.country;
    const scriptName = SCRIPTS[presetLocale.script as keyof typeof SCRIPTS] || presetLocale.script;

    return (
      <span className='language-chip language-chip--extended'>
        <LocaleLabel
          langName={langName}
          countryName={countryName}
          scriptName={scriptName}
          localeCode={localeCode}
          size='inherit'
        />
      </span>
    );
  }

  const parts = localeCode.split('-');
  const langCode = parts[0];
  const countryCode = parts[1];
  const scriptCode = parts[2];

  const langName = LANGUAGES[langCode as keyof typeof LANGUAGES] || langCode;
  const countryName = countryCode
    ? COUNTRIES[countryCode as keyof typeof COUNTRIES] || countryCode
    : null;
  const scriptName = scriptCode ? SCRIPTS[scriptCode as keyof typeof SCRIPTS] || scriptCode : null;

  return (
    <span className='language-chip language-chip--extended'>
      {isCustomLocale && (
        <>
          <span
            className='language-chip__custom'
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              color: 'var(--text-secondary, var(--gray-10))',
              marginRight: 6,
            }}
          >
            <IconSparkles size={12} />
            <span>Custom locale</span>
          </span>
        </>
      )}
      <LocaleLabel
        langName={langName}
        countryName={countryName}
        scriptName={scriptName}
        localeCode={localeCode}
        codePrefix='- '
        size='inherit'
      />
    </span>
  );
}
