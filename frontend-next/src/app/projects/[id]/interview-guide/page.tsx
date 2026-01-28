'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { IconArrowLeft } from '@tabler/icons-react';
import { useProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import { Button, Card, CardContent, CardHeader, CardTitle, Container, EmptyContent, Flex, Text } from '@/components/ui';
import { SurveyCreator, SurveyCreatorComponent } from 'survey-creator-react';
import 'survey-core/survey-core.min.css';
import 'survey-creator-core/survey-creator-core.min.css';
import { getCreatorThemeForCreatorUI, getSurveyThemeForCreator } from '@/lib/surveyTheme';
import { getStoredData, setStoredData, STORAGE_KEYS } from '@/lib/storage';
import { InterviewGuide } from '@/types/projects';
import { toast } from 'sonner';
import { ProjectHeader } from '../_components/ProjectHeader';

type Mode = 'design' | 'template-open' | 'template-detailed';
type ProjectSection = 'overview' | 'setup' | 'participants';

function useProjectSection(): ProjectSection {
  const pathname = usePathname();
  const sections: ProjectSection[] = ['overview', 'setup', 'participants'];
  
  const currentSection = sections.find(section => 
    pathname.includes(`/${section}`)
  ) || 'overview';
  
  return currentSection;
}

export default function InterviewGuidePage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const projectId = params.id as string;
  const currentSection = useProjectSection();
  
  const { data: project, isLoading, error } = useProject(projectId);
  const [mode, setMode] = useState<Mode>('design');
  const [creator, setCreator] = useState<SurveyCreator | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  useEffect(() => {
    if (!project || !projectId) return;
    
    // Initialize SurveyJS Creator
    const surveyCreator = new SurveyCreator({
      showLogicTab: false,
      showTranslationTab: false,
      showDesignerTab: true,
      showTestSurveyTab: false,
      showJSONEditorTab: true,
      showEmbededSurveyTab: false,
      showThemeTab: false,
    });

    // Customize Creator UI first screen (Designer tab, tabs bar, editable layout) — primary #2563eb, secondary #9333ea, background #f8fafc
    surveyCreator.applyCreatorTheme(getCreatorThemeForCreatorUI());
    
    // Load existing guide if available
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, []);
    const existingGuide = guides.find(g => g.projectId === projectId && g.isActive);
    if (existingGuide) {
      surveyCreator.JSON = existingGuide.surveyJson as any;
    }
    
    // Apply shared theme (primary #2563eb, secondary #9333ea, white background)
    surveyCreator.theme = getSurveyThemeForCreator() as any;
    setCreator(surveyCreator);
    setIsInitialized(true);
    
    return () => {
      if (surveyCreator) {
        surveyCreator.onModified.clear();
      }
    };
  }, [project, projectId]);
  
  const handleBack = () => {
    router.push('/projects');
  };

  const handleSectionChange = (section: ProjectSection) => {
    if (section === 'overview') {
      router.push(`/projects/${projectId}`);
    } else {
      router.push(`/projects/${projectId}/${section}`);
    }
  };
  
  const handleSave = () => {
    if (!creator || !projectId) return;
    
    const surveyJson = creator.JSON;
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, []);
    
    // Deactivate previous versions
    guides.forEach(g => {
      if (g.projectId === projectId) g.isActive = false;
    });
    
    const newGuide: InterviewGuide = {
      id: crypto.randomUUID(),
      projectId: projectId,
      version: guides.filter(g => g.projectId === projectId).length + 1,
      surveyJson,
      interviewerNotes: {},
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    
    guides.push(newGuide);
    setStoredData(STORAGE_KEYS.GUIDES, guides);
    toast.success('Interview guide saved');
  };
  
  const applyOpenQuestionsTemplate = () => {
    if (!creator || !project?.scale) {
      toast.error('Scale is required to generate template');
      return;
    }
    
    const pages: any[] = [];
    const elements: any[] = [];
    
    project.scale.items.forEach((item) => {
      elements.push({
        type: 'html',
        name: `item_${item.itemId}_header`,
        html: `<h3>Item ${item.itemId}</h3><p><strong>${item.itemText}</strong></p>`,
      });
      
      elements.push({
        type: 'comment',
        name: `item_${item.itemId}_comments`,
        title: 'Please share your thoughts about this question:',
        isRequired: false,
      });
    });
    
    pages.push({
      name: 'page1',
      elements: elements,
    });
    
    creator.JSON = {
      title: 'Cognitive Debriefing Interview - Open Questions',
      pages: pages,
    };
    
    setMode('design');
    toast.success('Open questions template applied');
  };
  
  const applyDetailedTemplate = () => {
    if (!creator || !project?.scale) {
      toast.error('Scale is required to generate template');
      return;
    }
    
    const questionTemplates = [
      {
        name: 'comprehension',
        title: 'Comprehension',
        description: 'Assess understanding of item text',
        question: 'What do you think this question is asking you?',
      },
      {
        name: 'paraphrase',
        title: 'Paraphrase',
        description: 'Verify interpretation through restatement',
        question: 'Can you put this question in your own words?',
      },
      {
        name: 'response_process',
        title: 'Response Process',
        description: 'Understand cognitive process for answering',
        question: 'How did you decide on your answer? What were you thinking about?',
      },
      {
        name: 'response_option_probe',
        title: 'Response Option Probe',
        description: 'Explore understanding of scale anchors',
        question: 'What does [response option] mean to you? How is it different from [other option]?',
      },
      {
        name: 'relevance',
        title: 'Relevance',
        description: 'Assess item applicability to patient experience',
        question: 'Is this question relevant to your experience with [condition]?',
      },
      {
        name: 'completeness',
        title: 'Completeness',
        description: 'Identify missing concepts',
        question: 'Is there anything about [concept] that this questionnaire doesn\'t ask about but should?',
      },
      {
        name: 'difficulty',
        title: 'Difficulty',
        description: 'Identify problematic items',
        question: 'Were any questions confusing or hard to answer? Which ones and why?',
      },
      {
        name: 'suggestion',
        title: 'Suggestion',
        description: 'Gather improvement ideas',
        question: 'How would you change this question to make it clearer?',
      },
    ];
    
    const pages: any[] = [];
    
    // Create a separate page for each scale item
    project.scale.items.forEach((item) => {
      const elements: any[] = [];
      
      // Item header
      elements.push({
        type: 'html',
        name: `item_${item.itemId}_header`,
        html: `<h2>Item ${item.itemId}</h2><p><strong>${item.itemText}</strong></p>${item.concept ? `<p><em>Concept: ${item.concept}</em></p>` : ''}`,
      });
      
      // Add all question templates for this item
      questionTemplates.forEach((template) => {
        elements.push({
          type: 'comment',
          name: `item_${item.itemId}_${template.name}`,
          title: `${template.title}: ${template.question}`,
          description: template.description,
          isRequired: false,
        });
      });
      
      // Each item gets its own page
      pages.push({
        name: `item_${item.itemId}_page`,
        title: `Item ${item.itemId}`,
        elements: elements,
      });
    });
    
    creator.JSON = {
      title: 'Cognitive Debriefing Interview - Detailed Questions',
      pages: pages,
    };
    
    setMode('design');
    toast.success(`Detailed template applied: ${pages.length} pages created (one per item)`);
  };
  
  if (isLoading) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <Text>Loading project...</Text>
      </Container>
    );
  }

  if (error || !project) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <EmptyContent
          title='Project not found'
          description='The project you are looking for does not exist.'
          state='error'
          actions={
            <Link href='/projects'>
              <Button variant='outlined'>Back to Projects</Button>
            </Link>
          }
        />
      </Container>
    );
  }
  
  return (
    <Flex
      direction='column'
      style={{ overflowX: 'hidden', width: '100%', maxWidth: '100vw', flex: 1 }}
      className='project-interview-guide__page'
    >
      <Card isPanel size='small' disablePadding className='project-interview-guide__card' style={{ flex: 1 }}>
        <ProjectHeader 
          project={project} 
          onBack={handleBack}
          currentSection={currentSection}
          onSectionChange={handleSectionChange}
        />
        <CardContent>
          <Flex direction='column' gap='4'>
            <Flex direction='column' gap='2'>
              <Text size='large' weight='bold'>
                Design Interview Guide
              </Text>
              <Text size='2' color='gray'>
                {project.name}
              </Text>
            </Flex>
            
            <Card>
              <CardHeader>
                <Flex justify='between' align='center'>
                  <CardTitle>Interview Guide Designer</CardTitle>
                  <Flex gap='2'>
                    <Button variant='outlined' onClick={() => setMode('template-open')}>
                      Apply Template: Open Questions
                    </Button>
                    <Button variant='outlined' onClick={() => setMode('template-detailed')}>
                      Apply Template: Detailed Questions
                    </Button>
                    {creator && (
                      <Button onClick={handleSave}>
                        Save Guide
                      </Button>
                    )}
                  </Flex>
                </Flex>
              </CardHeader>
              <CardContent>
                {mode === 'template-open' && (
                  <Card variant='soft' color='blue' className='mb-4'>
                    <CardContent>
                      <Flex direction='column' gap='3'>
                        <Text weight='bold'>Open Questions Template</Text>
                        <Text size='2' color='gray'>
                          This template will create a free-text comment field for each scale item, 
                          allowing participants to share their thoughts freely.
                        </Text>
                        <Flex gap='2'>
                          <Button onClick={applyOpenQuestionsTemplate} size='small'>
                            Apply Template
                          </Button>
                          <Button variant='outlined' onClick={() => setMode('design')} size='small'>
                            Cancel
                          </Button>
                        </Flex>
                      </Flex>
                    </CardContent>
                  </Card>
                )}
                
                {mode === 'template-detailed' && (
                  <Card variant='soft' color='blue' className='mb-4'>
                    <CardContent>
                      <Flex direction='column' gap='3'>
                        <Text weight='bold'>Detailed Questions Template</Text>
                        <Text size='2' color='gray'>
                          This template will create a comprehensive set of questions for each scale item, 
                          including: Comprehension, Paraphrase, Response Process, Response Option Probe, 
                          Relevance, Completeness, Difficulty, and Suggestion.
                        </Text>
                        <Flex gap='2'>
                          <Button onClick={applyDetailedTemplate} size='small'>
                            Apply Template
                          </Button>
                          <Button variant='outlined' onClick={() => setMode('design')} size='small'>
                            Cancel
                          </Button>
                        </Flex>
                      </Flex>
                    </CardContent>
                  </Card>
                )}
                
                {isInitialized && creator ? (
                  <div className="border rounded-lg overflow-hidden bg-white" style={{ minHeight: '600px' }}>
                    <SurveyCreatorComponent creator={creator} />
                  </div>
                ) : (
                  <Flex justify='center' align='center' style={{ minHeight: '600px' }}>
                    <Text color='gray'>Loading SurveyJS Creator...</Text>
                  </Flex>
                )}
              </CardContent>
            </Card>
          </Flex>
        </CardContent>
      </Card>
    </Flex>
  );
}
