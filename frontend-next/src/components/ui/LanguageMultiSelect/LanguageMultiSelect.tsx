'use client';

import { IconX } from '@tabler/icons-react';
import { forwardRef, useEffect, useMemo } from 'react';
import type { MultiSelectProps, SelectOption } from '@/components/ui';
import { Button, Checkbox, Flex, MultiSelect } from '@/components/ui';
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

export interface LanguageMultiSelectProps extends Omit<MultiSelectProps, 'options'> {
  /** Automatically load locales if not loaded */
  autoLoad?: boolean;
  /** Optional array of locale options to use instead of nLocales from context */
  locales?: LocaleOption[];
  /** Show selected badges below the select (default: false) */
  showBadges?: boolean;
}

/**
 * LanguageMultiSelect - MultiSelect component for choosing multiple languages/locales
 *
 * Automatically uses locales from AppDataContext and displays selected values as LanguageChip badges.
 * Supports all MultiSelect component props except 'options' (which is derived from nLocales or provided locales).
 * Can accept a custom array of locales via the 'locales' prop for use with PRESET_LOCALES or custom locale sets.
 *
 * @example
 * ```tsx
 * // Using locales from context (default)
 * <LanguageMultiSelect
 *   value={selectedLanguages}
 *   onValueChange={setSelectedLanguages}
 *   label="Select Languages"
 * />
 *
 * // Using custom locales array
 * <LanguageMultiSelect
 *   value={selectedLanguages}
 *   onValueChange={setSelectedLanguages}
 *   locales={presetLocaleOptions}
 *   label="Select Languages"
 * />
 * ```
 */
export const LanguageMultiSelect = forwardRef<HTMLButtonElement, LanguageMultiSelectProps>(
  (
    {
      autoLoad = true,
      locales: providedLocales,
      renderItem,
      renderBadge,
      showBadges = false,
      ...multiSelectProps
    },
    ref,
  ) => {
    const { nLocales, nLocalesLoading, loadNLocales } = useAppData();

    // Use provided locales if available, otherwise use nLocales from context
    const localesToUse = providedLocales ?? nLocales;

    // Load locales on mount if autoLoad is enabled and locales are not loaded (only if not using provided locales)
    useEffect(() => {
      if (!providedLocales && autoLoad && nLocales.length === 0 && !nLocalesLoading) {
        loadNLocales();
      }
    }, [providedLocales, autoLoad, nLocales.length, nLocalesLoading, loadNLocales]);

    // Convert locales to SelectOption format
    const options = useMemo(() => {
      return localesToUse.map((locale: LocaleOption) => ({
        value: getLocaleValue(locale),
        label: getLocaleLabel(locale),
        secondary: getLocaleSecondary(locale),
      }));
    }, [localesToUse]);

    // Custom renderItem for dropdown that shows checkbox and LanguageChip
    const languageRenderItem = useMemo(() => {
      if (renderItem) {
        return renderItem;
      }

      return (option: SelectOption, isSelected: boolean) => {
        const locale = localesToUse.find(
          (l: LocaleOption) =>
            l.value === option.value || l.code === option.value || l.id === option.value,
        );

        return (
          <Flex align='center' gap='2' style={{ width: '100%' }}>
            <Checkbox
              checked={isSelected}
              size='small'
              color='primary'
              variant='classic'
              onCheckedChange={() => {}}
              style={{ pointerEvents: 'none', flexShrink: 0 }}
            />
            <div className='list-item__content' style={{ flex: 1 }}>
              <div className='list-item__primary'>{option.label}</div>
              {option.secondary && <div className='list-item__secondary'>{option.secondary}</div>}
            </div>
            {locale && (
              <span
                className='list-item__icon list-item__icon--end'
                style={{ display: 'flex', alignItems: 'center' }}
              >
                <LanguageChip
                  localeCode={locale.code || locale.value || locale.id || ''}
                  size='xsmall'
                  showTooltip={false}
                />
              </span>
            )}
          </Flex>
        );
      };
    }, [localesToUse, renderItem]);

    // Custom renderBadge for selected values that shows LanguageChip
    const languageRenderBadge = useMemo(() => {
      if (renderBadge) {
        return renderBadge;
      }

      return (option: SelectOption, onRemove: () => void) => {
        const locale = localesToUse.find(
          (l: LocaleOption) =>
            l.value === option.value || l.code === option.value || l.id === option.value,
        );

        if (!locale) {
          return null;
        }

        return (
          <LanguageChip
            localeCode={locale.code || locale.value || locale.id || ''}
            size='small'
            endIcon={
              <Button
                type='button'
                isIconOnly
                size='xsmall'
                variant='ghost'
                onClick={onRemove}
                aria-label={`Remove ${option.label}`}
              >
                <IconX />
              </Button>
            }
          />
        );
      };
    }, [localesToUse, renderBadge]);

    return (
      <MultiSelect
        ref={ref}
        {...multiSelectProps}
        options={options}
        renderItem={languageRenderItem}
        renderBadge={showBadges ? languageRenderBadge : () => null}
        maxTags={0}
        showSingleSelectedLabelInTrigger={true}
        searchable={false}
        disabled={multiSelectProps.disabled || (!providedLocales && nLocalesLoading)}
      />
    );
  },
);

LanguageMultiSelect.displayName = 'LanguageMultiSelect';
