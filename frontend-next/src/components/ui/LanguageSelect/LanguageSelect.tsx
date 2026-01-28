'use client';

import { forwardRef, useEffect, useMemo } from 'react';
import type { BadgeVariant, SelectOption, SelectProps } from '@/components/ui';
import { Select } from '@/components/ui';
import { LanguageChip } from '@/components/ui/LanguageChip';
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

function getLocaleValue(locale: LocaleOption): string {
  const v = locale as unknown as Record<string, unknown>;
  const raw = v.value ?? v.code ?? v.id;
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'number') return String(raw);
  return '';
}

function getLocaleLabel(locale: LocaleOption): string {
  const v = locale as unknown as Record<string, unknown>;
  return (
    toText(v.label) ||
    toText(v.name) ||
    toText(v.rawName) ||
    toText(v.raw_name) ||
    toText(v.nativeName) ||
    toText(v.native_name) ||
    getLocaleValue(locale)
  );
}

function getLocaleSecondary(locale: LocaleOption): string | undefined {
  const v = locale as unknown as Record<string, unknown>;
  const native = toText(v.nativeName) || toText(v.native_name);
  const label = getLocaleLabel(locale);
  if (!native || native === label) return undefined;
  return native;
}

export interface LanguageSelectProps extends Omit<SelectProps, 'options'> {
  /** Automatically load locales if not loaded */
  autoLoad?: boolean;
  /** Filter locales by codes (e.g., ['en-US', 'fr-FR']) */
  filterByCodes?: string[];
  /** Variant for the language chip badge (default: 'contained') */
  chipVariant?: BadgeVariant;
}

/**
 * LanguageSelect - Select component for choosing a single language/locale
 *
 * Automatically uses locales from AppDataContext and displays them with LanguageChip.
 * Supports all Select component props except 'options' (which is derived from nLocales).
 *
 * @example
 * ```tsx
 * <LanguageSelect
 *   value={selectedLanguage}
 *   onValueChange={setSelectedLanguage}
 *   label="Select Language"
 * />
 * ```
 */
export const LanguageSelect = forwardRef<HTMLButtonElement, LanguageSelectProps>(
  (
    {
      renderItem,
      value,
      autoLoad = true,
      filterByCodes,
      chipVariant = 'contained',
      ...selectProps
    },
    ref,
  ) => {
    const { nLocales, nLocalesLoading, loadNLocales } = useAppData();

    // Load locales on mount if autoLoad is enabled and locales are not loaded
    useEffect(() => {
      if (autoLoad && nLocales.length === 0 && !nLocalesLoading) {
        loadNLocales();
      }
    }, [autoLoad, nLocales.length, nLocalesLoading, loadNLocales]);

    // Filter locales by codes if filterByCodes is provided
    const filteredLocales = useMemo(() => {
      if (filterByCodes && filterByCodes.length > 0) {
        return nLocales.filter((locale: LocaleOption) =>
          filterByCodes.some(
            (code) => locale.value === code || locale.code === code || locale.id === code,
          ),
        );
      }
      return nLocales;
    }, [nLocales, filterByCodes]);

    // Convert filteredLocales to SelectOption format
    const options = useMemo(() => {
      return filteredLocales.map((locale: LocaleOption) => ({
        value: getLocaleValue(locale),
        label: getLocaleLabel(locale),
        secondary: getLocaleSecondary(locale),
      }));
    }, [filteredLocales]);

    // Get selected locale for trigger display
    const selectedLocale = useMemo(() => {
      if (!value) return null;
      return filteredLocales.find(
        (locale: LocaleOption) =>
          locale.value === value || locale.code === value || locale.id === value,
      );
    }, [value, filteredLocales]);

    // Custom renderItem that shows LanguageChip
    const languageRenderItem = useMemo(() => {
      if (renderItem) {
        return renderItem;
      }

      return (option: SelectOption) => {
        const locale = filteredLocales.find(
          (l: LocaleOption) =>
            l.value === option.value || l.code === option.value || l.id === option.value,
        );

        return (
          <>
            <div className='list-item__content'>
              <div className='list-item__primary'>{option.label}</div>
              {option.secondary && <div className='list-item__secondary'>{option.secondary}</div>}
            </div>
            {locale && (
              <span className='list-item__icon list-item__icon--end'>
                <LanguageChip
                  localeCode={locale.code || locale.value || locale.id || ''}
                  size='xsmall'
                  variant={chipVariant}
                  showTooltip={false}
                />
              </span>
            )}
          </>
        );
      };
    }, [filteredLocales, renderItem, chipVariant]);

    return (
      <Select
        ref={ref}
        {...selectProps}
        value={value}
        options={options}
        renderItem={languageRenderItem}
        startIcon={
          selectedLocale ? (
            <LanguageChip
              localeCode={selectedLocale.code || selectedLocale.value || selectedLocale.id || ''}
              size='xsmall'
              variant='surface'
            />
          ) : undefined
        }
        disabled={selectProps.disabled || nLocalesLoading}
      />
    );
  },
);

LanguageSelect.displayName = 'LanguageSelect';
