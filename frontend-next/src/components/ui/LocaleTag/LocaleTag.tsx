'use client';

import React, { useEffect, useState } from 'react';
import { Tooltip } from '@/components/ui';
import { COUNTRIES, LANGUAGES, PRESET_LOCALES, SCRIPTS } from '@/config/common';
import { useAppData } from '@/context/AppDataContext';
import type { LocaleOption } from '@/types/AppData';

function toText(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'object') {
    const v: Record<string, unknown> = value as Record<string, unknown>;
    const candidates = [
      'label',
      'name',
      'title',
      'value',
      'text',
      'display',
      'rawName',
      'raw_name',
      'nativeName',
      'native_name',
    ] as const;

    for (const key of candidates) {
      const nested = v[key];
      if (typeof nested === 'string' && nested.trim()) return nested;
    }

    for (const nested of Object.values(v)) {
      if (typeof nested === 'string' && nested.trim()) return nested;
    }
  }
  return '';
}

interface LocaleTagProps {
  localeCode: string;
  size?: 'small' | 'medium' | 'x-small';
  variant?: 'dashboard' | 'table' | 'detail';
  className?: string;
  style?: React.CSSProperties;
}

export const LocaleTag: React.FC<LocaleTagProps> = ({
  localeCode,
  size = 'small',
  variant = 'dashboard',
  className,
  style,
}) => {
  const { nLocales } = useAppData();
  const [localeInfo, setLocaleInfo] = useState<LocaleOption | null>(null);
  const isValidLocaleCode = Boolean(localeCode) && typeof localeCode === 'string';

  // Deprecation warning
  React.useEffect(() => {
    console.warn(
      'LocaleTag is deprecated and will be removed in a future version. Please use LanguageChip instead. ' +
        'See: https://github.com/your-repo/docs/migration-guide',
    );
  }, []);

  useEffect(() => {
    if (!isValidLocaleCode) {
      setLocaleInfo(null);
      return;
    }
    // Find the locale info for this code
    const locale = nLocales.find(
      (l) => l.value === localeCode || l.code === localeCode || l.id === localeCode,
    );
    setLocaleInfo(locale || null);
  }, [isValidLocaleCode, localeCode, nLocales]);

  // Locales are loaded by AppDataContext - no need to fetch here
  if (!isValidLocaleCode) {
    return (
      <span
        style={{
          fontSize: '12px',
          color: 'var(--gray-11)',
          fontStyle: 'italic',
        }}
      >
        No locale
      </span>
    );
  }

  const getDisplayText = () => {
    if (localeInfo) {
      // Always show the language code in the tag
      return localeInfo.code || localeInfo.value || localeCode || 'Unknown';
    }
    // Fallback to the original code
    return localeCode || 'Unknown';
  };

  const getHintText = () => {
    if (localeInfo) {
      // Use the name field which comes from full_name in backend
      const displayName =
        (() => {
          const v = localeInfo as unknown as Record<string, unknown>;
          return toText(v.name) || toText(v.label) || toText(v.rawName) || toText(v.raw_name) || '';
        })() ||
        localeInfo.code ||
        localeInfo.value ||
        localeCode;

      // Only show the name, no code
      return displayName;
    }

    // Fallback: Try to construct name from code parts for custom locales
    if (localeCode && typeof localeCode === 'string') {
      // Check if it's in PRESET_LOCALES first
      const presetName = PRESET_LOCALES[localeCode as keyof typeof PRESET_LOCALES]?.name;
      if (presetName) {
        return `${presetName} [${localeCode}]`;
      }

      // Parse custom locale code (e.g., "sq-AL-Taml" -> "Albanian (Albania) [Tamil]")
      const parts = localeCode.split('-');
      const langCode = parts[0];
      const countryCode = parts[1];
      const scriptCode = parts[2];

      const langName = LANGUAGES[langCode as keyof typeof LANGUAGES];
      const countryName = countryCode ? COUNTRIES[countryCode as keyof typeof COUNTRIES] : null;
      const scriptName = scriptCode ? SCRIPTS[scriptCode as keyof typeof SCRIPTS] : null;

      if (langName && countryName && scriptName) {
        return `${langName} (${countryName}) [${scriptName}]`;
      } else if (langName && countryName) {
        return `${langName} (${countryName})`;
      } else if (langName && scriptName) {
        return `${langName} [${scriptName}]`;
      } else if (langName) {
        return langName;
      }
    }

    // Final fallback
    return localeCode ? localeCode.toUpperCase() : 'Unknown Locale';
  };

  const getStyles = () => {
    const baseStyles: React.CSSProperties = {
      display: 'inline-block',
      borderRadius: '4px',
      fontWeight: 500,
      cursor: 'default',
      ...style,
    };

    switch (variant) {
      case 'dashboard':
        return {
          ...baseStyles,
          fontSize: size === 'small' ? '0.75rem' : '0.875rem',
          color: 'var(--gray-11)',
          backgroundColor: 'var(--gray-3)',
          padding: size === 'small' ? '2px 6px' : '4px 8px',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'var(--gray-5)',
        };
      case 'table':
        return {
          ...baseStyles,
          fontSize: size === 'small' ? '0.7rem' : '0.75rem',
          padding: size === 'small' ? '2px 6px' : '3px 7px',
          backgroundColor: 'var(--accent-3)',
          color: 'var(--accent-11)',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'var(--accent-6)',
        };
      case 'detail':
        return {
          ...baseStyles,
          fontSize: size === 'small' ? '0.875rem' : '1rem',
          padding: size === 'small' ? '4px 8px' : '6px 12px',
          backgroundColor: 'var(--accent-3)',
          color: 'var(--accent-11)',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'var(--accent-6)',
        };
      default:
        return baseStyles;
    }
  };

  return (
    <Tooltip content={getHintText()}>
      <span className={className} style={getStyles()}>
        {getDisplayText()}
      </span>
    </Tooltip>
  );
};
