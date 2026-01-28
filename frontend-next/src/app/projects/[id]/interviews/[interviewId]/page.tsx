'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconArrowLeft, IconDeviceFloppy, IconFileText, IconPlayerPlay, IconPlayerPause, IconSparkles } from '@tabler/icons-react';
import { useProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import { useParticipants } from '@/services/queriesFn/cogdebriefParticipantsFn';
import { useInterviews } from '@/hooks/useInterviews';
import { getStoredData, STORAGE_KEYS } from '@/lib/storage';
import { InterviewGuide } from '@/types/projects';
import { Button, Card, CardContent, CardHeader, CardTitle, Container, EmptyContent, Flex, Text, Dialog, Tabs, Badge } from '@/components/ui';
import { TextArea } from '@/components/ui/TextArea/TextArea';
import ParticipantHistoryPanel from '@/components/participants/ParticipantHistoryPanel';
import { FileDropzone } from '@/components/Shared/FileDropzone';
import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import 'survey-core/survey-core.min.css';
import { getSurveyThemeForCreator } from '@/lib/surveyTheme';
import { toast } from 'sonner';

export default function InterviewFormPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const interviewId = params.interviewId as string;
  
  const { data: project, isLoading: projectLoading } = useProject(projectId);
  const { data: participants = [] } = useParticipants(projectId);
  const { interviews, updateInterview, addInterviewEvent } = useInterviews(projectId);
  const [surveyModel, setSurveyModel] = useState<Model | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [interviewerNotes, setInterviewerNotes] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [transcriptFile, setTranscriptFile] = useState<File | null>(null);
  const [isGeneratingTranscript, setIsGeneratingTranscript] = useState(false);
  const [transcriptContent, setTranscriptContent] = useState<string | null>(null);
  const [transcriptContentUA, setTranscriptContentUA] = useState<string | null>(null);
  const [isTranscriptDialogOpen, setIsTranscriptDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'en' | 'ua'>('en');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [isDistributingTranscript, setIsDistributingTranscript] = useState(false);
  
  const interview = interviews.find(i => i.id === interviewId);
  const participant = interview ? participants.find(p => p.id === interview.participantId) : null;
  
  // Get interview guide
  const guide = useMemo(() => {
    if (!interview) return null;
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, []);
    return guides.find(g => g.id === interview.guideId) || null;
  }, [interview]);
  
  // Initialize survey model
  useEffect(() => {
    if (!guide || !interview) return;
    
    const surveyJson = guide.surveyJson as any;
    
    // Apply shared theme (primary #2563eb, secondary #9333ea, white background)
    surveyJson.theme = JSON.parse(JSON.stringify(getSurveyThemeForCreator()));
    
    const survey = new Model(surveyJson);
    
    // Load existing responses if any
    if (interview.responses && Object.keys(interview.responses).length > 0) {
      survey.data = interview.responses;
      setFormData(interview.responses);
    }
    
    // Track changes
    survey.onValueChanged.add((sender) => {
      setFormData(sender.data);
      setHasUnsavedChanges(true);
    });
    
    setSurveyModel(survey);
    
    return () => {
      survey.onValueChanged.clear();
    };
  }, [guide, interview]);
  
  // Load interviewer notes
  useEffect(() => {
    if (interview?.interviewerNotes) {
      setInterviewerNotes(interview.interviewerNotes);
    }
  }, [interview]);
  
  const handleSave = () => {
    if (!interview) return;
    
    const now = new Date().toISOString();
    
    // Determine new status
    let newStatus = interview.status;
    if (interview.status === 'scheduled') {
      newStatus = 'in_progress';
    }
    
    // Update interview
    updateInterview(interview.id, {
      responses: formData,
      status: newStatus as any,
      conductedDate: interview.conductedDate || now,
      interviewerNotes: interviewerNotes || undefined,
    });
    
    // Add saved event
    const savedEvent = {
      id: crypto.randomUUID(),
      type: 'saved' as const,
      timestamp: now,
    };
    addInterviewEvent(interview.id, savedEvent);
    
    setHasUnsavedChanges(false);
    toast.success('Interview responses saved');
  };
  
  const handleComplete = () => {
    if (!interview) return;
    
    const now = new Date().toISOString();
    
    // Update interview to completed
    updateInterview(interview.id, {
      responses: formData,
      status: 'completed',
      completedDate: now,
      conductedDate: interview.conductedDate || now,
      interviewerNotes: interviewerNotes || undefined,
    });
    
    // Add completed event
    const completedEvent = {
      id: crypto.randomUUID(),
      type: 'saved' as const,
      timestamp: now,
    };
    addInterviewEvent(interview.id, completedEvent);
    
    setHasUnsavedChanges(false);
    toast.success('Interview completed');
    router.push(`/projects/${projectId}/interviews`);
  };

  const handleTranscriptUpload = async (file: File) => {
    // Validate MP3 file
    if (!file.name.toLowerCase().endsWith('.mp3')) {
      toast.error('Please upload an MP3 file');
      return;
    }

    // Cleanup previous audio
    if (audioElement) {
      audioElement.pause();
      audioElement.src = '';
      setAudioElement(null);
    }
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setIsPlaying(false);

    setTranscriptFile(file);
    setIsGeneratingTranscript(true);
    setTranscriptContent(null);
    setTranscriptContentUA(null);

    // Create audio URL for playback
    const url = URL.createObjectURL(file);
    setAudioUrl(url);

    // Simulate transcript generation for 3 seconds
    setTimeout(() => {
      setIsGeneratingTranscript(false);
      // English transcript
      const placeholderTranscript = `Item Q1
Interviewer: Please read the question aloud and tell me what you are thinking as you answer.
Participant: "How often do you forget to take your medication?" This is clear. I'm thinking about how often I actually forget, not when I choose not to take it. The answer options fit, so I can answer easily.

Item Q2
Interviewer: Please read the next question aloud and share your thoughts.
Participant: "Do you take your medication at the right time?" I understand this as the prescribed time. I did pause a little because my timing is different on weekends, but I still knew how to answer.

Item Q3
Interviewer: Please read the question aloud and explain your thinking.
Participant: "Do you skip taking your medication when you feel well?" This is clear. I thought about times when symptoms improve. No issues answering.

Item Q4
Interviewer: Please read the question aloud and tell me what it means to you.
Participant: "Do you reduce your medication dose when you experience side effects?" It's clear. I understood it as changing the dose on my own because of side effects.

Item Q5
Interviewer: Please read the final question aloud and share your thoughts.
Participant: "How important is it for you to take your medication exactly as prescribed?" This is clear and easy to answer. The response options make sense.

Interviewer: Thank you. That concludes the interview.`;
      setTranscriptContent(placeholderTranscript);

      // Ukrainian transcript
      const uaTranscript = `Інтерв'юер: Будь ласка, прочитайте питання вголос і розкажіть, про що ви думаєте, відповідаючи.

Учасник:
«Як часто ви забуваєте приймати ліки?»
Питання зрозуміле. Я думаю про випадки, коли саме забуваю прийняти ліки, а не коли свідомо пропускаю прийом. Варіанти відповідей підходять.

Інтерв'юер: Будь ласка, прочитайте наступне питання вголос і поділіться своїми думками.

Учасник:
«Чи приймаєте ви ліки в правильний час?»
Я розумію це як час, призначений лікарем. Я трохи замислився, тому що у вихідні мій розклад відрізняється, але загалом відповідь обрати можу.

Інтерв'юер: Будь ласка, прочитайте питання вголос і поясніть свої думки.

Учасник:
«Чи пропускаєте ви прийом ліків, коли відчуваєте себе добре?»
Питання чітке та зрозуміле. Труднощів із відповіддю не було.

Інтерв'юер: Будь ласка, прочитайте питання вголос і скажіть, що воно для вас означає.

Учасник:
«Чи зменшуєте ви дозу ліків, коли відчуваєте побічні ефекти?»
Я розумію це як самостійне зменшення дози через побічні ефекти. Питання зрозуміле.

Інтерв'юер: Будь ласка, прочитайте останнє питання вголос і поділіться своїми думками.

Учасник:
«Наскільки важливо для вас приймати ліки точно за призначенням?»
Питання зрозуміле, варіанти відповідей логічні та легко підходять до моєї думки.

Інтерв'юер: Дякую, інтерв'ю завершено.`;
      setTranscriptContentUA(uaTranscript);
      toast.success('Transcript generated successfully');
    }, 3000);
  };

  const handlePlayPause = () => {
    if (!audioUrl) return;

    if (!audioElement) {
      const audio = new Audio(audioUrl);
      audio.addEventListener('ended', () => setIsPlaying(false));
      setAudioElement(audio);
      audio.play();
      setIsPlaying(true);
    } else {
      if (isPlaying) {
        audioElement.pause();
        setIsPlaying(false);
      } else {
        audioElement.play();
        setIsPlaying(true);
      }
    }
  };

  // Cleanup audio URL and element on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (audioElement) {
        audioElement.pause();
        audioElement.src = '';
      }
    };
  }, [audioUrl, audioElement]);

  const handleViewTranscript = () => {
    setActiveTab('en');
    setIsTranscriptDialogOpen(true);
  };

  const handleDistributeTranscript = async () => {
    if (!transcriptContent || !surveyModel || !guide) {
      toast.error('Transcript or survey not available');
      return;
    }

    setIsDistributingTranscript(true);

    try {
      // Parse transcript to extract Q&A pairs
      const transcriptLines = transcriptContent.split('\n');
      const qaPairs: Array<{ questionNum: number; response: string }> = [];
      
      let currentQuestionNum: number | null = null;
      let currentResponse: string[] = [];
      let isInParticipantResponse = false;

      for (const line of transcriptLines) {
        const trimmedLine = line.trim();
        
        // Detect question items (Item Q1, Item Q2, etc.)
        const questionMatch = trimmedLine.match(/Item\s+Q(\d+)/i);
        if (questionMatch) {
          // Save previous response if exists
          if (currentQuestionNum !== null && currentResponse.length > 0) {
            qaPairs.push({
              questionNum: currentQuestionNum,
              response: currentResponse.join(' ').trim(),
            });
          }
          currentQuestionNum = parseInt(questionMatch[1], 10);
          currentResponse = [];
          isInParticipantResponse = false;
          continue;
        }

        // Detect participant responses
        if (trimmedLine.startsWith('Participant:')) {
          isInParticipantResponse = true;
          // Extract text after "Participant:"
          const responseText = trimmedLine.replace(/^Participant:\s*/i, '').trim();
          if (responseText) {
            // Remove quoted question text if present
            const cleanedText = responseText.replace(/^["'«»].*?["'«»]\s*/, '').trim();
            if (cleanedText) {
              currentResponse.push(cleanedText);
            }
          }
          continue;
        }

        // Continue collecting participant response lines
        if (isInParticipantResponse && trimmedLine && !trimmedLine.startsWith('Interviewer:')) {
          currentResponse.push(trimmedLine);
        }
      }

      // Save last response
      if (currentQuestionNum !== null && currentResponse.length > 0) {
        qaPairs.push({
          questionNum: currentQuestionNum,
          response: currentResponse.join(' ').trim(),
        });
      }

      // Get survey questions
      const surveyJson = guide.surveyJson as any;
      const pages = surveyJson.pages || [];
      const allQuestions: Array<{ name: string; title: string; index: number }> = [];
      
      pages.forEach((page: any) => {
        const elements = page.elements || [];
        elements.forEach((element: any, index: number) => {
          if (element.type && element.name) {
            allQuestions.push({
              name: element.name,
              title: element.title || '',
              index: allQuestions.length,
            });
          }
        });
      });

      // Map transcript responses to survey questions
      const updatedData: Record<string, any> = { ...formData };
      let distributedCount = 0;

      qaPairs.forEach(({ questionNum, response }) => {
        // Try to find question by name (Q1, Q2, etc.) or by index
        const questionIndex = questionNum - 1; // Q1 -> index 0
        
        if (questionIndex >= 0 && questionIndex < allQuestions.length) {
          const question = allQuestions[questionIndex];
          
          // Check question type and set value accordingly
          const questionElement = pages
            .flatMap((p: any) => p.elements || [])
            .find((e: any) => e.name === question.name);

          if (questionElement) {
            // For text/comment questions, set the response directly
            if (questionElement.type === 'text' || questionElement.type === 'comment' || questionElement.type === 'multipletext') {
              updatedData[question.name] = response;
              distributedCount++;
            }
            // For choice questions, try to extract choice or set as text
            else if (questionElement.type === 'radiogroup' || questionElement.type === 'dropdown' || questionElement.type === 'checkbox') {
              // Try to match response to choices
              const choices = questionElement.choices || [];
              const matchingChoice = choices.find((choice: any) => {
                const choiceText = typeof choice === 'string' ? choice : choice.text || choice.value || '';
                return response.toLowerCase().includes(choiceText.toLowerCase()) || 
                       choiceText.toLowerCase().includes(response.toLowerCase());
              });
              
              if (matchingChoice) {
                const choiceValue = typeof matchingChoice === 'string' ? matchingChoice : matchingChoice.value || matchingChoice.text;
                updatedData[question.name] = questionElement.type === 'checkbox' ? [choiceValue] : choiceValue;
                distributedCount++;
              } else {
                // If no match, store as text in a comment field or first available text field
                updatedData[question.name] = response;
                distributedCount++;
              }
            } else {
              // For other types, try to set as text
              updatedData[question.name] = response;
              distributedCount++;
            }
          }
        }
      });

      // Update survey model and form data
      if (surveyModel) {
        surveyModel.data = updatedData;
        setFormData(updatedData);
        setHasUnsavedChanges(true);
      }

      toast.success(`Distributed ${distributedCount} responses from transcript to questions`);
    } catch (error) {
      console.error('Error distributing transcript:', error);
      toast.error('Failed to distribute transcript entries');
    } finally {
      setIsDistributingTranscript(false);
    }
  };

  if (projectLoading) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <Text>Loading...</Text>
      </Container>
    );
  }

  if (!project || !interview || !participant || !guide) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <EmptyContent
          title='Interview not found'
          description='The interview you are looking for does not exist.'
          state='error'
          actions={
            <Link href={`/projects/${projectId}/interviews`}>
              <Button variant='outlined'>Back to Interviews</Button>
            </Link>
          }
        />
      </Container>
    );
  }
  
  return (
    <div style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Container size='expand' className='page__container' style={{ overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column', paddingBottom: 0, flex: 1, minHeight: 0 }}>
        <Flex direction='row' gap='6' style={{ width: '100%', height: '100%', overflow: 'hidden', flex: 1, minHeight: 0 }}>
          {/* Left Column: Form + Interview Notes */}
          <Flex direction='column' gap='0' style={{ flex: 1, maxWidth: '800px', height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <Flex direction='column' gap='2' style={{ flexShrink: 0, padding: 'var(--space-4)' }}>
              <Link 
                href={`/projects/${projectId}/interviews`}
                style={{ textDecoration: 'none' }}
              >
                <Button variant='ghost' size='small' startIcon={<IconArrowLeft size={16} />}>
                  Back to Interviews
                </Button>
              </Link>
              <Flex justify='between' align='center'>
                <Flex direction='column' gap='1'>
                  <Text size='6' weight='bold'>
                    Conduct Interview
                  </Text>
                  <Text size='2' color='gray'>
                    {participant.codedId} • {project.name}
                  </Text>
                </Flex>
                <Flex gap='2'>
                  {hasUnsavedChanges && (
                    <Text size='2' color='orange'>Unsaved changes</Text>
                  )}
                  <Button onClick={handleSave} variant='outlined' startIcon={<IconDeviceFloppy size={16} />}>
                    Save
                  </Button>
                  {interview.status !== 'completed' && (
                    <Button onClick={handleComplete}>
                      Complete Interview
                    </Button>
                  )}
                </Flex>
              </Flex>
            </Flex>
            
            <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: '0 var(--space-4) var(--space-8)', minHeight: 0 }}>
              <Card>
                <CardHeader>
                  <CardTitle>Interview Responses</CardTitle>
                </CardHeader>
                <CardContent>
                  {surveyModel ? (
                    <div className="survey-container">
                      <Survey model={surveyModel} />
                    </div>
                  ) : (
                    <Flex justify='center' py='6'>
                      <Text color='gray'>Loading interview form...</Text>
                    </Flex>
                  )}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Interviewer Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <Flex direction='column' gap='3'>
                    <TextArea
                      value={interviewerNotes}
                      onChange={(e) => {
                        setInterviewerNotes(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      placeholder="Add any additional notes about this interview..."
                      rows={6}
                    />
                    <Text size='1' color='gray'>
                      Notes are saved automatically when you click Save or Complete Interview.
                    </Text>
                  </Flex>
                </CardContent>
              </Card>
            </div>
          </Flex>
          
          {/* Right Column: Transcript + History + Comments */}
          <Flex direction='column' style={{ width: '384px', flexShrink: 0, height: '100%', overflowY: 'auto', overflowX: 'hidden', minHeight: 0 }}>
            <div style={{ paddingTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', paddingLeft: 'var(--space-4)', paddingRight: 'var(--space-4)' }}>
              <Card>
                <CardHeader>
                  <CardTitle>Transcript</CardTitle>
                </CardHeader>
                <CardContent>
                  <Flex direction='column' gap='3'>
                    {!transcriptFile && !transcriptContent ? (
                      <FileDropzone
                        accept="audio/mpeg,audio/mp3,.mp3"
                        maxSize={100 * 1024 * 1024} // 100MB
                        onFile={handleTranscriptUpload}
                        onError={(error) => toast.error(error)}
                      />
                    ) : isGeneratingTranscript ? (
                      <Flex direction='column' align='center' gap='2' py='4'>
                        <Text size='3' weight='medium'>Generating transcript...</Text>
                        <Text size='2' color='gray'>Please wait while we process your audio file.</Text>
                      </Flex>
                    ) : transcriptContent ? (
                      <Flex direction='column' gap='3'>
                        {transcriptFile && (
                          <Flex align='center' gap='3'>
                            <IconFileText size={20} />
                            <Text size='2' style={{ flex: 1 }}>{transcriptFile.name}</Text>
                            {audioUrl && (
                              <Button
                                onClick={handlePlayPause}
                                variant='outlined'
                                size='small'
                                startIcon={isPlaying ? <IconPlayerPause size={16} /> : <IconPlayerPlay size={16} />}
                              >
                                {isPlaying ? 'Pause' : 'Play'}
                              </Button>
                            )}
                          </Flex>
                        )}
                        <Flex gap='2'>
                          <Button 
                            onClick={handleDistributeTranscript} 
                            variant='outlined' 
                            startIcon={<IconSparkles size={16} />}
                            disabled={isDistributingTranscript || !surveyModel}
                            style={{ flex: 1 }}
                          >
                            {isDistributingTranscript ? 'Distributing...' : 'AI Distribute'}
                          </Button>
                          <Button onClick={handleViewTranscript} variant='outlined' startIcon={<IconFileText size={16} />}>
                            View
                          </Button>
                        </Flex>
                      </Flex>
                    ) : null}
                  </Flex>
                </CardContent>
              </Card>

              <ParticipantHistoryPanel
                events={interview.history || []}
                comments={[]}
                onAddComment={() => {
                  toast.info('Comments are added via Interviewer Notes');
                }}
              />
            </div>
          </Flex>
        </Flex>
      </Container>

      {/* Transcript Dialog */}
      <Dialog.Root open={isTranscriptDialogOpen} onOpenChange={setIsTranscriptDialogOpen}>
        <Dialog.Content size='large'>
          <Dialog.Header title='Transcript' />
          <Dialog.Body>
            <Tabs.Root value={activeTab} onValueChange={(value) => setActiveTab(value as 'en' | 'ua')}>
              <Tabs.List>
                <Tabs.Trigger value='en'>
                  <Flex align='center' gap='2'>
                    <Text>EN</Text>
                    <Badge color='blue' size='1'>Translated</Badge>
                  </Flex>
                </Tabs.Trigger>
                <Tabs.Trigger value='ua'>UA</Tabs.Trigger>
              </Tabs.List>
              <Tabs.Content value='en'>
                <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.6', color: 'var(--gray-12)', paddingTop: 'var(--space-4)' }}>
                  {transcriptContent || 'No transcript available'}
                </div>
              </Tabs.Content>
              <Tabs.Content value='ua'>
                <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.6', color: 'var(--gray-12)', paddingTop: 'var(--space-4)' }}>
                  {transcriptContentUA || 'No transcript available'}
                </div>
              </Tabs.Content>
            </Tabs.Root>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close>
              <Button variant='outlined'>Close</Button>
            </Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  );
}
