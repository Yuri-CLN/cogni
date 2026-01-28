'use client';

import { useEffect, useRef, useState } from 'react';
import { SurveyCreator, SurveyCreatorComponent } from 'survey-creator-react';
import defaultSurvey from '@/data/default-survey.json';
import defaultTheme from '@/data/default-survey-theme.json';
import { useProjectGuides, useCreateGuide } from '@/services/queriesFn/cogdebriefGuidesFn';
import { toast } from '@/hooks/use-toast';
import { Button, Card, CardContent, CardHeader, EmptyContent, Flex, Text } from '@/components/ui';

// Keep SurveyJS CSS local to this feature (project-specific)
import 'survey-core/survey-core.min.css';
import 'survey-creator-core/survey-creator-core.min.css';

interface InterviewGuideDesignerProps {
  projectId: string;
  height?: string;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(v: unknown): v is UnknownRecord {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export default function InterviewGuideDesigner({
  projectId,
  height = '600px',
}: InterviewGuideDesignerProps) {
  const creatorRef = useRef<SurveyCreator | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: guides = [] } = useProjectGuides(projectId);
  const createGuideMutation = useCreateGuide();

  // Find active guide
  const activeGuide = guides.find((g) => g.isActive);

  useEffect(() => {
    if (isInitialized) return undefined;

    let cleanup: (() => void) | undefined;

    try {
      const creator = new SurveyCreator({
        showLogicTab: true,
        showTranslationTab: false,
        showDesignerTab: true,
        showTestSurveyTab: true,
        showJSONEditorTab: true,
        showEmbededSurveyTab: false,
      });

      // Start from default survey JSON or existing guide
      let surveyJson: UnknownRecord;
      if (activeGuide && isRecord(activeGuide.surveyJson)) {
        surveyJson = JSON.parse(JSON.stringify(activeGuide.surveyJson)) as UnknownRecord;
      } else {
        surveyJson = JSON.parse(JSON.stringify(defaultSurvey)) as UnknownRecord;
      }

      // Apply default theme (SurveyJS theme object)
      if (defaultTheme) {
        (surveyJson as UnknownRecord).theme = JSON.parse(JSON.stringify(defaultTheme));
      }

      creator.JSON = surveyJson as unknown as Record<string, unknown>;

      creatorRef.current = creator;
      setIsInitialized(true);
      setError(null);

      cleanup = () => {
        if (creatorRef.current) creatorRef.current.onModified.clear();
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

  const handleSave = async () => {
    if (!creatorRef.current) {
      toast.error('SurveyJS Creator not initialized');
      return;
    }

    try {
      const surveyJson = creatorRef.current.JSON as Record<string, unknown>;
      await createGuideMutation.mutateAsync({
        projectId,
        data: {
          surveyJson,
          interviewerNotes: {},
        },
      });
      toast.success('Interview guide saved successfully');
    } catch (error) {
      toast.error('Failed to save interview guide');
    }
  };

  if (error) {
    return (
      <Card isPanel>
        <CardContent style={{ height, minHeight: height }}>
          <EmptyContent
            state="error"
            title="Error loading SurveyJS Creator"
            description={error}
          />
        </CardContent>
      </Card>
    );
  }

  if (!isInitialized || !creatorRef.current) {
    return (
      <Card isPanel>
        <CardContent style={{ height, minHeight: height }}>
          <EmptyContent
            state="default"
            title="Loading SurveyJS Creator..."
            description="Please wait"
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card isPanel disablePadding variant='contained' color='secondary'>
      <CardHeader
        divider
        size='small'
        cardTitle='Interview Guide Designer'
        endSlot={
          <Flex gap='2'>
            <Button variant='outlined' onClick={() => {}}>
              Preview
            </Button>
            <Button
              variant='contained'
              color='secondary'
              onClick={handleSave}
              disabled={createGuideMutation.isPending}
            >
              Save
            </Button>
          </Flex>
        }
      />

      <CardContent
        style={{
          '--card-padding': '0',
          padding: 0,
          paddingTop: '0 !important',

          // border: '1px solid var(--gray-6)',
          // borderRadius: '8px',
          // overflow: 'hidden',
          // backgroundColor: 'var(--color-panel)',
          height,
          minHeight: height,
        }}
      >
        <SurveyCreatorComponent creator={creatorRef.current} />
      </CardContent>
    </Card>
  );
}
