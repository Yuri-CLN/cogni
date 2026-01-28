'use client';

import clsx from 'clsx';
import { forwardRef, type ReactNode, useEffect, useState } from 'react';
import { LocaleLabel } from './LocaleLabel';
import { getLocaleTooltipContent } from './localeTooltip';
import {
  Badge,
  type BadgeColor,
  type BadgeProps,
  type BadgeVariant,
  Tooltip,
} from '@/components/ui';
import { COUNTRIES, LANGUAGES, PRESET_LOCALES, SCRIPTS } from '@/config/common';
import { useAppData } from '@/context/AppDataContext';
import type { LocaleOption } from '@/types/AppData';

export interface LanguageChipProps extends Omit<BadgeProps, 'color' | 'variant'> {
  localeCode: string;
  // Allow explicit override of mapped values
  color?: BadgeColor;
  variant?: BadgeVariant;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  // Allow custom label override
  label?: string;
  // Show tooltip with full language name
  showTooltip?: boolean;
  // Show extended view with language, country, script, and ISO code
  extended?: boolean;
  // Custom locale styling (applied when locale is not in PRESET_LOCALES)
  customLocaleColor?: BadgeColor;
  customLocaleVariant?: BadgeVariant;
}

/**
 * LanguageChip - Language badge component for displaying locale codes
 *
 * Displays language badges with automatic mapping based on locale code.
 * Uses AppDataContext to get locale information and displays the code with tooltip showing full name.
 *
 * TODO: In the future, this component should be renamed to LocaleChip for consistency.
 * LocaleTag is the old version that will be replaced by this component.
 *
 * @example
 * ```tsx
 * // Basic usage
 * <LanguageChip localeCode="en-US" />
 *
 * // With custom size
 * <LanguageChip localeCode="fr-FR" size="small" />
 *
 * // Override color
 * <LanguageChip localeCode="de-DE" color="primary" />
 *
 * // Extended view showing full details
 * <LanguageChip localeCode="en-US" extended={true} />
 *
 * // Custom locale with custom styling
 * <LanguageChip
 *   localeCode="sq-AL-Taml"
 *   customLocaleColor="info"
 *   customLocaleVariant="soft"
 * />
 * ```
 */
export const LanguageChip = forwardRef<HTMLDivElement, LanguageChipProps>(
  (
    {
      localeCode,
      color: explicitColor,
      variant: explicitVariant,
      startIcon: explicitStartIcon,
      endIcon: explicitEndIcon,
      label: explicitLabel,
      showTooltip = true,
      extended = false,
      customLocaleColor = 'default',
      customLocaleVariant = 'dashed',
      children,
      className,
      ...badgeProps
    },
    ref,
  ) => {
    const { nLocales } = useAppData();
    const [localeInfo, setLocaleInfo] = useState<LocaleOption | null>(null);

    useEffect(() => {
      // Find the locale info for this code
      const locale = nLocales.find(
        (l) => l.value === localeCode || l.code === localeCode || l.id === localeCode,
      );
      setLocaleInfo(locale ?? null);
    }, [localeCode, nLocales]);

    // Return null if localeCode is invalid
    if (!localeCode || typeof localeCode !== 'string') {
      return null;
    }

    const getDisplayText = (): string | ReactNode => {
      if (explicitLabel) {
        return explicitLabel;
      }

      // Extended view: show "Language (Country) [Script] - ISO_CODE" with spans
      if (extended) {
        // Check if it's in PRESET_LOCALES first
        const presetLocale = PRESET_LOCALES[localeCode as keyof typeof PRESET_LOCALES];
        if (presetLocale) {
          const langName =
            LANGUAGES[presetLocale.language as keyof typeof LANGUAGES] || presetLocale.language;
          const countryName =
            COUNTRIES[presetLocale.country as keyof typeof COUNTRIES] || presetLocale.country;
          const scriptName =
            SCRIPTS[presetLocale.script as keyof typeof SCRIPTS] || presetLocale.script;

          return (
            <LocaleLabel
              langName={langName}
              countryName={countryName}
              scriptName={scriptName}
              localeCode={localeCode}
              size='inherit'
              variant='chipPreset'
            />
          );
        }

        // Parse custom locale code (e.g., "sq-AL-Taml" -> "Albanian (Albania) [Tamil] - sq-AL-Taml")
        const parts = localeCode.split('-');
        const langCode = parts[0];
        const countryCode = parts[1];
        const scriptCode = parts[2];

        const langName = LANGUAGES[langCode as keyof typeof LANGUAGES] || langCode;
        const countryName = countryCode
          ? COUNTRIES[countryCode as keyof typeof COUNTRIES] || countryCode
          : null;
        const scriptName = scriptCode
          ? SCRIPTS[scriptCode as keyof typeof SCRIPTS] || scriptCode
          : null;

        return (
          <LocaleLabel
            langName={langName}
            countryName={countryName}
            scriptName={scriptName}
            localeCode={localeCode}
            codePrefix='- '
            size='inherit'
          />
        );
      }

      // Standard view: show code only
      if (localeInfo) {
        // Always show the language code in the chip
        return localeInfo.code || localeInfo.value || localeCode || 'Unknown';
      }
      // Fallback to the original code
      return localeCode || 'Unknown';
    };

    const getTooltipContent = (): ReactNode => {
      return getLocaleTooltipContent(localeCode);
    };

    // Determine if locale is custom (not in PRESET_LOCALES)
    const isCustomLocale = !PRESET_LOCALES[localeCode as keyof typeof PRESET_LOCALES];

    // Use different color and variant for custom locales if not explicitly set
    // For color: use explicitColor if it was explicitly provided, otherwise use default 'default' or customLocaleColor for custom locales
    const finalColor =
      explicitColor !== undefined ? explicitColor : isCustomLocale ? customLocaleColor : 'default';
    // For variant: use explicitVariant if it was explicitly provided, otherwise use default 'contained' or customLocaleVariant for custom locales
    const finalVariant =
      explicitVariant !== undefined
        ? explicitVariant
        : isCustomLocale
          ? customLocaleVariant
          : 'contained';

    const displayText = getDisplayText();
    const finalChildren = children ?? displayText;
    const tooltipContent = getTooltipContent();

    const badge = (
      <Badge
        ref={ref}
        color={finalColor}
        variant={finalVariant}
        startIcon={explicitStartIcon}
        endIcon={explicitEndIcon}
        className={clsx('language-chip', className, {
          'language-chip--extended': extended,
        })}
        {...badgeProps}
      >
        {finalChildren}
      </Badge>
    );

    if (showTooltip && tooltipContent) {
      return <Tooltip content={tooltipContent}>{badge}</Tooltip>;
    }

    return badge;
  },
);

LanguageChip.displayName = 'LanguageChip';
