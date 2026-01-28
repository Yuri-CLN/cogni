'use client';

import { useEffect, useRef, useState } from 'react';
import { type ITheme, Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import 'survey-core/survey-core.min.css';
import defaultSurvey from '@/data/default-survey.json';
import { defaultSurveyTheme } from '@/config/surveyTheme';

interface DemographicsSurveyProps {
  surveyJson?: unknown;
  initialData?: Record<string, unknown>;
  onComplete?: (data: Record<string, unknown>) => void;
  onUpdate?: (data: Record<string, unknown>) => void;
}

export default function DemographicsSurvey({
  surveyJson,
  initialData,
  onComplete,
  onUpdate,
}: DemographicsSurveyProps) {
  const surveyRef = useRef<Model | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [surveyModel, setSurveyModel] = useState<Model | null>(null);

  useEffect(() => {
    // Use provided survey JSON or default
    const json = surveyJson || JSON.parse(JSON.stringify(defaultSurvey));

    // Create survey model
    const survey = new Model(json);

    // Apply theme
    if (defaultSurveyTheme) {
      survey.applyTheme(defaultSurveyTheme as ITheme);
    }

    // Set initial data if provided
    if (initialData && Object.keys(initialData).length > 0) {
      survey.data = initialData;
    }

    // Handle completion
    if (onComplete) {
      survey.onComplete.add((sender) => {
        const data = sender.data as Record<string, unknown>;
        onComplete(data);
      });
    }

    // Handle value changes for real-time updates
    if (onUpdate) {
      survey.onValueChanged.add((sender) => {
        const data = sender.data as Record<string, unknown>;
        onUpdate(data);
      });
    }

    surveyRef.current = survey;
    setSurveyModel(survey);

    return () => {
      if (surveyRef.current) {
        surveyRef.current.onComplete.clear();
        surveyRef.current.onValueChanged.clear();
      }
    };
  }, [surveyJson, onComplete, onUpdate]);

  // Update survey data when initialData changes (for random data generation)
  useEffect(() => {
    if (surveyRef.current && initialData && Object.keys(initialData).length > 0) {
      surveyRef.current.data = initialData;
    }
  }, [initialData]);

  if (!surveyModel) {
    return (
      <div className='p-4 text-center' style={{ color: 'var(--gray-9)' }}>
        Loading survey...
      </div>
    );
  }

  return (
    <div ref={containerRef} className='survey-container'>
      <Survey model={surveyModel} />
    </div>
  );
}
