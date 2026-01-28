'use client';

import React, { useEffect, useMemo } from 'react';
import { LanguageChip } from '@/components/ui/LanguageChip';
import { Select } from '@/components/ui/Select';
import { useAppData } from '@/context/AppDataContext';
import { languages } from '@/data/languages';
import type { LocaleOption } from '@/types/AppData';

type UnknownRecord = Record<string, unknown>;

function isRecord(v: unknown): v is UnknownRecord {
  return typeof v === 'object' && v !== null;
}

function getLocaleIdValue(locale: unknown): string {
  if (!isRecord(locale)) return '';
  const id = locale.id;
  if (typeof id === 'number') return String(id);
  if (typeof id === 'string' && id.trim()) return id;
  const value = locale.value;
  if (typeof value === 'string' && value.trim()) return value;
  const code = locale.code;
  if (typeof code === 'string' && code.trim()) return code;
  return '';
}

function getLocaleLabel(locale: unknown): string {
  if (!isRecord(locale)) return '';
  const label = locale.label;
  if (typeof label === 'string' && label.trim()) return label;
  const name = locale.name;
  if (typeof name === 'string' && name.trim()) return name;
  const value = locale.value;
  if (typeof value === 'string' && value.trim()) return value;
  const code = locale.code;
  if (typeof code === 'string' && code.trim()) return code;
  return '';
}

function getLocaleSecondary(locale: unknown): string | undefined {
  if (!isRecord(locale)) return undefined;
  const native = locale.nativeName ?? locale.native_name;
  const nativeText = typeof native === 'string' ? native.trim() : '';
  const label = getLocaleLabel(locale);
  if (!nativeText || nativeText === label) return undefined;
  return nativeText;
}

function getLocaleCodeOrValue(locale: unknown): string {
  if (!isRecord(locale)) return '';
  const code = locale.code;
  const value = locale.value;
  if (typeof code === 'string' && code.trim()) return code;
  if (typeof value === 'string' && value.trim()) return value;
  return '';
}

export interface CreateAssignmentLanguageSelectProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  projectTargetLanguages?: string[];
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  className?: string;
  size?: 'small' | 'medium' | 'large';
}

export const CreateAssignmentLanguageSelect: React.FC<CreateAssignmentLanguageSelectProps> = ({
  label,
  value,
  onValueChange,
  projectTargetLanguages = [],
  disabled = false,
  required = false,
  placeholder = 'Select locale',
  className,
  size = 'medium',
  ...props
}) => {
  const { nLocales, nLocalesLoading, loadNLocales } = useAppData();

  useEffect(() => {
    if (nLocales.length === 0 && !nLocalesLoading) {
      loadNLocales();
    }
  }, [nLocales.length, nLocalesLoading, loadNLocales]);

  const { options, selectedLocaleForChip, localeByValue } = useMemo(() => {
    const mvpOrder = languages.map((l) => l.code);
    const mvpSet = new Set(mvpOrder);

    const mvpLocales: LocaleOption[] = [];
    const otherLocales: LocaleOption[] = [];
    const map = new Map<string, LocaleOption>();

    for (const locale of nLocales) {
      const idValue = getLocaleIdValue(locale);
      const codeOrValue = getLocaleCodeOrValue(locale);
      if (idValue) {
        map.set(idValue, locale);
      }

      const bucketKey = codeOrValue || idValue;
      if (bucketKey && mvpSet.has(bucketKey)) {
        mvpLocales.push(locale);
      } else {
        otherLocales.push(locale);
      }
    }

    // Deduplicate by id/value
    const uniqueById = (items: LocaleOption[]) => {
      const seen = new Set<string>();
      return items.filter((l) => {
        const id = getLocaleIdValue(l);
        if (!id) return false;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
    };

    const mvpSorted = uniqueById(mvpLocales).sort((a, b) => {
      const aKey = getLocaleCodeOrValue(a) || getLocaleIdValue(a);
      const bKey = getLocaleCodeOrValue(b) || getLocaleIdValue(b);
      return mvpOrder.indexOf(aKey) - mvpOrder.indexOf(bKey);
    });

    const otherSorted = uniqueById(otherLocales).sort((a, b) =>
      getLocaleLabel(a).localeCompare(getLocaleLabel(b)),
    );

    const mappedMvp = mvpSorted.map((locale) => ({
      value: getLocaleIdValue(locale),
      label: getLocaleLabel(locale),
      secondary: getLocaleSecondary(locale),
    }));
    const mappedOther = otherSorted.map((locale) => ({
      value: getLocaleIdValue(locale),
      label: getLocaleLabel(locale),
      secondary: getLocaleSecondary(locale),
    }));

    const combined = [
      { value: 'none', label: placeholder },
      ...mappedMvp,
      ...(mappedMvp.length > 0 && mappedOther.length > 0
        ? [{ value: '__divider__', label: '', disabled: true as const }]
        : []),
      ...mappedOther,
    ];

    const selected =
      nLocales.find((l) => getLocaleIdValue(l) === value) ||
      nLocales.find((l) => getLocaleCodeOrValue(l) === value) ||
      null;

    return { options: combined, selectedLocaleForChip: selected, localeByValue: map };
  }, [nLocales, placeholder, value]);

  return (
    <Select
      label={label}
      required={required}
      size={size || 'medium'}
      value={value || 'none'}
      onValueChange={(v) => onValueChange(v === 'none' ? '' : v)}
      options={options}
      renderItem={(option) => {
        if (option.value === '__divider__') {
          return <div className='create-assignment-modal__locale-divider' aria-hidden='true' />;
        }

        // Placeholder option
        if (option.value === 'none') {
          return <span>{option.label}</span>;
        }

        const locale = localeByValue.get(option.value);
        const localeCode =
          (locale && (getLocaleCodeOrValue(locale) || getLocaleIdValue(locale))) || option.value;

        return (
          <>
            <div className='list-item__content'>
              <div className='list-item__primary'>{option.label}</div>
              {option.secondary && <div className='list-item__secondary'>{option.secondary}</div>}
            </div>
            <span className='list-item__icon list-item__icon--end'>
              <LanguageChip localeCode={localeCode} size='xsmall' variant='surface' />
            </span>
          </>
        );
      }}
      {...props}
      disabled={disabled || nLocalesLoading}
      className={className}
      startIcon={
        selectedLocaleForChip ? (
          <LanguageChip
            localeCode={
              getLocaleCodeOrValue(selectedLocaleForChip) || getLocaleIdValue(selectedLocaleForChip)
            }
            size='xsmall'
            variant='surface'
          />
        ) : undefined
      }
    />
  );
};
