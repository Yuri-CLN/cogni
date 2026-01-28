'use client';

import React, { useEffect, useState } from 'react';
import { type ITheme, Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import 'survey-core/survey-core.min.css';
import { defaultSurveyTheme } from '@/config/surveyTheme';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

interface SurveyFormProps {
  jsonConfig: string | object;
  customTheme?: string | object;

  onComplete?: (result: Record<string, unknown>) => void;

  onValueChanged?: (result: Record<string, unknown>) => void;
}

export const SurveyForm: React.FC<SurveyFormProps> = ({
  jsonConfig,
  customTheme,
  onComplete,
  onValueChanged,
}) => {
  const [survey, setSurvey] = useState<Model | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize custom elements if available (matching Survey.tsx behavior)
    // This allows custom widgets like emojirating, buttonrating, badgeselector, etc.
    const initCustomElements = async () => {
      try {
        const customElementsModule = (await import('@/components')) as {
          initializeCustomElements?: () => void;
        };
        if (typeof customElementsModule.initializeCustomElements === 'function') {
          customElementsModule.initializeCustomElements();
        }
      } catch {
        // Custom elements initialization is optional - continue without it if not available
        // This won't break forms that don't use custom widgets
      }
    };

    const createSurvey = async () => {
      // Initialize custom elements first if available
      await initCustomElements();

      try {
        let parsedConfig: unknown;
        let parsedTheme: ITheme | undefined;

        // Parse the JSON config if it's a string
        if (typeof jsonConfig === 'string') {
          parsedConfig = JSON.parse(jsonConfig) as unknown;
        } else {
          parsedConfig = jsonConfig;
        }

        // Parse the custom theme if provided, otherwise use default
        if (customTheme) {
          if (typeof customTheme === 'string') {
            const themeCandidate: unknown = JSON.parse(customTheme) as unknown;
            parsedTheme = isRecord(themeCandidate) ? (themeCandidate as ITheme) : undefined;
          } else {
            parsedTheme = isRecord(customTheme) ? (customTheme as ITheme) : undefined;
          }
        } else {
          // Use the default custom theme
          parsedTheme = defaultSurveyTheme as unknown as ITheme;
        }

        // Create the survey model
        const surveyModel = new Model(parsedConfig);

        // Apply theme
        if (parsedTheme) {
          surveyModel.applyTheme(parsedTheme);
        }

        // Set up event handlers
        if (onComplete) {
          surveyModel.onComplete.add((sender) => {
            const data: unknown = sender.data;
            onComplete(isRecord(data) ? data : {});
          });
        }

        if (onValueChanged) {
          surveyModel.onValueChanged.add((sender) => {
            const data: unknown = sender.data;
            onValueChanged(isRecord(data) ? data : {});
          });
        }

        setSurvey(surveyModel);
        setError(null);
      } catch (err) {
        console.error('Error creating survey:', err);
        setError(err instanceof Error ? err.message : 'Failed to create survey');
        setSurvey(null);
      }
    };

    createSurvey();
  }, [jsonConfig, customTheme, onComplete, onValueChanged]);

  if (error) {
    return (
      <div
        style={{
          padding: '20px',
          border: '1px solid var(--red-6)',
          borderRadius: '6px',
          backgroundColor: 'var(--red-2)',
          color: 'var(--red-11)',
        }}
      >
        <h4 style={{ margin: '0 0 8px 0', fontSize: '0.875rem', fontWeight: '600' }}>
          Survey Configuration Error
        </h4>
        <p style={{ margin: 0, fontSize: '0.75rem', lineHeight: '1.4' }}>{error}</p>
      </div>
    );
  }

  if (!survey) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '200px',
          color: 'var(--gray-9)',
        }}
      >
        <div
          style={{
            width: '20px',
            height: '20px',
            border: '2px solid var(--gray-6)',
            borderTop: '2px solid var(--accent-9)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}
        />
        <span style={{ marginLeft: '8px' }}>Loading form...</span>
      </div>
    );
  }

  return (
    <div
      style={{
        width: '100%',
      }}
    >
      <Survey model={survey} />
    </div>
  );
};
