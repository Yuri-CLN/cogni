import { StylesManager } from 'survey-core'
import defaultSurveyTheme from '@/data/default-survey-theme.json'

/**
 * Custom colors for survey/creator theme. Used by creator.theme (survey preview)
 * and by getCreatorThemeForCreatorUI() / getSurveyThemeForCreator().
 * White background; primary/accent/green text all #2563eb (no teal).
 */
const CREATOR_THEME_COLORS = {
  '--sjs-primary-backcolor': '#2563eb',
  '--sjs-primary-backcolor-light': 'rgba(37, 99, 235, 0.1)',
  '--sjs-primary-backcolor-dark': '#1d4ed8',
  '--sjs-secondary-backcolor': '#9333ea',
  '--sjs-secondary-backcolor-light': 'rgba(147, 51, 234, 0.1)',
  '--sjs-secondary-backcolor-semi-light': 'rgba(147, 51, 234, 0.25)',
  '--sjs-general-backcolor': '#ffffff',
  '--sjs-general-backcolor-dark': '#f8f8f8',
  '--sjs-general-backcolor-dim': '#ffffff',
  '--sjs-general-backcolor-dim-light': '#f8f8f8',
  '--sjs-general-backcolor-dim-dark': '#f5f5f5',
  '--sjs-special-green': '#2563eb',
  '--sjs-special-green-light': 'rgba(37, 99, 235, 0.1)',
  '--sjs-special-green-forecolor': '#ffffff',
  /* Designer uses these internally for teal; override so text/accent = #2563eb */
  '--sjs-primary-background-500': '#2563eb',
  '--sjs-primary-background-400': '#1d4ed8',
  '--sjs-primary-background-10': 'rgba(37, 99, 235, 0.1)',
  '--sjs-secondary-background-500': '#9333ea',
  '--sjs-secondary-background-10': 'rgba(147, 51, 234, 0.1)',
  '--sjs-secondary-background-25': 'rgba(147, 51, 234, 0.25)',
  '--sjs-semantic-green-background-500': '#2563eb',
  '--sjs-semantic-green-background-10': 'rgba(37, 99, 235, 0.1)',
  '--sjs2-color-project-brand-600': '#2563eb',
  '--sjs2-color-project-accent-600': '#2563eb',
  '--sjs2-palette-green-600': '#2563eb',
} as const

/**
 * Theme JSON to assign to creator.theme so the survey preview in both
 * DemographicsBuilder and InterviewGuidePage uses our brand colors.
 * Based on default-survey-theme with primary #2563eb, secondary #9333ea,
 * background white.
 */
export function getSurveyThemeForCreator(): Record<string, unknown> {
  const base = defaultSurveyTheme as Record<string, unknown>
  const baseVars = (base.cssVariables || {}) as Record<string, string>
  return {
    ...base,
    cssVariables: {
      ...baseVars,
      ...CREATOR_THEME_COLORS,
    },
  }
}

/**
 * Creator UI theme for the Designer first screen (tabs, toolbar, editable
 * layout). The Designer merges creator.creatorTheme.cssVariables over the
 * built-in theme. Pass this to creator.applyCreatorTheme() so the teal
 * default becomes primary #2563eb, secondary #9333ea, white background.
 */
export function getCreatorThemeForCreatorUI(): {
  themeName: string
  iconsSet: string
  cssVariables: Record<string, string>
} {
  return {
    themeName: 'default',
    iconsSet: 'v2',
    cssVariables: { ...CREATOR_THEME_COLORS },
  }
}

/**
 * Apply custom colors to SurveyJS standalone surveys (StylesManager).
 * Must run before any survey component mounts. Creator preview uses
 * creator.theme (getSurveyThemeForCreator) instead.
 */
function applySurveyTheme(): void {
  StylesManager.applyTheme('defaultV2')
  const colors = StylesManager.ThemeColors['defaultV2']
  if (colors) {
    colors['$primary-color'] = '#2563eb'
    colors['$secondary-color'] = '#9333ea'
    colors['$main-background-color'] = '#ffffff'
  }
}

applySurveyTheme()
