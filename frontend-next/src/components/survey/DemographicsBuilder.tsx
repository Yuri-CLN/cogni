'use client';

import { useEffect, useRef, useState } from 'react';
import { SurveyCreator, SurveyCreatorComponent } from 'survey-creator-react';
import type { DemographicField } from '@/types/projects';
import defaultSurvey from '@/data/default-survey.json';
import { getCreatorThemeForCreatorUI, getSurveyThemeForCreator } from '@/lib/surveyTheme';

// Keep SurveyJS CSS local to this feature (project-specific)
import 'survey-core/survey-core.min.css';
import 'survey-creator-core/survey-creator-core.min.css';

interface DemographicsBuilderProps {
  value?: DemographicField[];
  onChange: (fields: DemographicField[]) => void;
  height?: string;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(v: unknown): v is UnknownRecord {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function toChoiceText(choice: unknown): string {
  if (typeof choice === 'string') return choice;
  if (!isRecord(choice)) return String(choice);
  const text = choice.text;
  const value = choice.value;
  if (typeof text === 'string' && text.trim()) return text;
  if (typeof value === 'string' && value.trim()) return value;
  return String(value ?? text ?? '');
}

export default function DemographicsBuilder({
  value = [],
  onChange,
  height = '600px',
}: DemographicsBuilderProps) {
  const creatorRef = useRef<SurveyCreator | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isInitialized) return undefined;

    let cleanup: (() => void) | undefined;

    try {
      const creator = new SurveyCreator({
        showLogicTab: false,
        showTranslationTab: false,
        showDesignerTab: true,
        showTestSurveyTab: false,
        showJSONEditorTab: true,
        showEmbededSurveyTab: false,
        showThemeTab: false,
      });

      // Customize Creator UI first screen (Designer tab, tabs bar, editable layout) — primary #2563eb, secondary #9333ea, background white
      creator.applyCreatorTheme(getCreatorThemeForCreatorUI());

      // Start from default survey JSON
      const surveyJson = JSON.parse(JSON.stringify(defaultSurvey)) as UnknownRecord;

      // Apply shared theme (primary #2563eb, secondary #9333ea, white background)
      const surveyTheme = getSurveyThemeForCreator();
      (surveyJson as UnknownRecord).theme = JSON.parse(JSON.stringify(surveyTheme));

      creator.JSON = surveyJson as unknown as Record<string, unknown>;
      
      // Apply theme to creator preview
      creator.theme = JSON.parse(JSON.stringify(surveyTheme)) as any;

      // Sync initial value -> survey JSON if provided
      if (Array.isArray(value) && value.length > 0) {
        const elements = value.map((f, index) => {
          const base = {
            name: f.name || f.id || `field_${index}`,
            title: f.label || f.name || `Field ${index + 1}`,
            isRequired: Boolean(f.required),
          } as UnknownRecord;

          switch (f.type) {
            case 'number':
              return { ...base, type: 'number' };
            case 'date':
              return { ...base, type: 'date' };
            case 'select':
              return { ...base, type: 'dropdown', choices: f.options || [] };
            case 'multiselect':
              return { ...base, type: 'checkbox', choices: f.options || [] };
            default:
              return { ...base, type: 'text' };
          }
        });

        const json = creator.JSON as UnknownRecord;
        if (!Array.isArray((json as UnknownRecord).pages)) {
          (json as UnknownRecord).pages = [{ name: 'page1', elements: [] }];
        }
        const pages = (json.pages as UnknownRecord[]) || [];
        if (!pages[0]) pages[0] = { name: 'page1', elements: [] };
        pages[0].elements = elements;
        creator.JSON = json as unknown as Record<string, unknown>;
      }

      let timeoutId: ReturnType<typeof setTimeout> | null = null;

      creator.onModified.add((_sender, options) => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          try {
            const currentJson = (creator.JSON || {}) as UnknownRecord;
            const pages = Array.isArray(currentJson.pages) ? currentJson.pages : [];
            const firstPage = isRecord(pages[0]) ? pages[0] : null;
            const elements = firstPage && Array.isArray(firstPage.elements) ? firstPage.elements : [];

            const fields: DemographicField[] = elements
              .map((element, index) => {
                if (!isRecord(element)) return null;
                const el = element;

                let fieldType: DemographicField['type'] = 'text';
                let optionsList: string[] | undefined;

                switch (el.type) {
                  case 'number':
                    fieldType = 'number';
                    break;
                  case 'date':
                    fieldType = 'date';
                    break;
                  case 'radiogroup':
                  case 'dropdown':
                    fieldType = 'select';
                    if (Array.isArray(el.choices)) optionsList = el.choices.map(toChoiceText);
                    break;
                  case 'checkbox':
                    fieldType = 'multiselect';
                    if (Array.isArray(el.choices)) optionsList = el.choices.map(toChoiceText);
                    break;
                  default:
                    fieldType = 'text';
                }

                const name = typeof el.name === 'string' ? el.name : `field_${index}`;
                const label =
                  typeof el.title === 'string'
                    ? el.title
                    : typeof el.name === 'string'
                      ? el.name
                      : `Field ${index + 1}`;

                return {
                  id: name,
                  name,
                  label,
                  type: fieldType,
                  options: optionsList,
                  required: Boolean(el.isRequired),
                } as DemographicField;
              })
              .filter((x): x is DemographicField => Boolean(x));

            // Only emit if SurveyJS reports a real change (avoid initial noise)
            if (options?.type) onChange(fields);
          } catch (err) {
            // eslint-disable-next-line no-console
            console.error('Error converting survey JSON:', err);
          }
        }, 250);
      });

      creatorRef.current = creator;
      setIsInitialized(true);
      setError(null);

      cleanup = () => {
        if (creatorRef.current) creatorRef.current.onModified.clear();
        if (timeoutId) clearTimeout(timeoutId);
      };
    } catch (err: unknown) {
      // eslint-disable-next-line no-console
      console.error('Error initializing SurveyJS Creator:', err);
      setError((err as Error)?.message || 'Failed to initialize SurveyJS Creator');
      setIsInitialized(false);
    }

    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <div
        style={{
          border: '1px solid var(--error-6)',
          borderRadius: '8px',
          padding: '2rem',
          backgroundColor: 'var(--error-2)',
          height,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
          }}
        >
          <p style={{ color: 'var(--error-11)', fontWeight: 500, marginBottom: '0.5rem' }}>
            Error loading SurveyJS Creator
          </p>
          <p style={{ fontSize: '0.875rem', color: 'var(--error-11)' }}>{error}</p>
        </div>
      </div>
    );
  }

  if (!isInitialized || !creatorRef.current) {
    return (
      <div
        style={{
          border: '1px solid var(--gray-6)',
          borderRadius: '8px',
          padding: '2rem',
          backgroundColor: 'var(--gray-2)',
          height,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--gray-11)', marginBottom: '0.5rem' }}>Loading SurveyJS Creator...</p>
            <div style={{ fontSize: '0.75rem', color: 'var(--gray-9)' }}>Please wait</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        border: '1px solid var(--gray-6)',
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: 'var(--color-panel)',
        height,
        minHeight: height,
      }}
    >
      <SurveyCreatorComponent creator={creatorRef.current} />
    </div>
  );
}

