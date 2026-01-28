'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconArrowLeft, IconSparkles, IconLock, IconLockOpen } from '@tabler/icons-react';
import { useProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import { useParticipants, useUpdateParticipant, useCreateParticipant } from '@/services/queriesFn/cogdebriefParticipantsFn';
import { Button, Card, CardContent, CardHeader, CardTitle, Container, EmptyContent, Flex, Text } from '@/components/ui';
import DemographicsSurvey from '@/components/survey/DemographicsSurvey';
import ParticipantHistoryPanel from '@/components/participants/ParticipantHistoryPanel';
import { toast } from 'sonner';
import defaultSurvey from '@/data/default-survey.json';

export default function ParticipantFormPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const participantId = params.participantId as string | undefined;
  
  const { data: project, isLoading: projectLoading } = useProject(projectId);
  const { data: participants = [] } = useParticipants(projectId);
  const updateParticipantMutation = useUpdateParticipant();
  const createParticipantMutation = useCreateParticipant();
  
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isSynthetic, setIsSynthetic] = useState(false);
  const previousFormDataRef = useRef<Record<string, any>>({});
  const hasTrackedInitialEntry = useRef(false);
  
  const isEditing = !!participantId && participantId !== 'new';
  const participant = isEditing ? participants.find(p => p.id === participantId) : null;
  
  useEffect(() => {
    if (isEditing && participant) {
      setFormData(participant.demographics as Record<string, any>);
      previousFormDataRef.current = { ...(participant.demographics as Record<string, any>) };
      setIsSynthetic(false);
      hasTrackedInitialEntry.current = false;
    } else {
      setFormData({});
      previousFormDataRef.current = {};
      setIsSynthetic(false);
      hasTrackedInitialEntry.current = false;
    }
  }, [isEditing, participant?.id]);
  
  if (projectLoading) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <Text>Loading project...</Text>
      </Container>
    );
  }

  if (!project) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <EmptyContent
          title='Project not found'
          description='The project you are looking for does not exist.'
          state='error'
          actions={
            <Link href='/projects'>
              <Button variant='outlined'>Back to Cognitive Debriefs</Button>
            </Link>
          }
        />
      </Container>
    );
  }
  
  // Build survey JSON from project demographics
  const buildSurveyJson = () => {
    // Use the demographics survey from the project's customDemographicFields
    // This should match what was configured in the DemographicsBuilder
    // For now, we'll use the default survey which contains the demographics form
    // In the future, this could be built from project.customDemographicFields
    return null; // null means use default survey
  };
  
  const handleFieldChange = (_field: string, _oldValue: any, _newValue: any) => {
    // Don't track individual field changes - only saves will be recorded
    // This prevents audit log clutter from every keystroke
  };
  
  const handleSurveyComplete = async (data: Record<string, any>) => {
    const now = new Date().toISOString();
    
    if (isEditing && participantId) {
      // Track what changed for the saved event
      const oldData = participant?.demographics as Record<string, any> || {};
      const changes: Record<string, { oldValue: any; newValue: any }> = {};
      
      // Find changed fields
      Object.keys({ ...oldData, ...data }).forEach(key => {
        if (JSON.stringify(oldData[key]) !== JSON.stringify(data[key])) {
          changes[key] = {
            oldValue: oldData[key],
            newValue: data[key]
          };
        }
      });
      
      try {
        await updateParticipantMutation.mutateAsync({
          projectId,
          participantId,
          data: { demographics: data },
        });
        toast.success('Participant updated');
        router.push(`/projects/${projectId}/participants`);
      } catch (error) {
        toast.error('Failed to update participant');
      }
    } else {
      // Create new participant
      try {
        await createParticipantMutation.mutateAsync({
          projectId,
          data: {
            demographics: data,
            status: 'draft',
            ...(isSynthetic && { isSynthetic: true }),
          },
        });
        toast.success(`Participant ${isSynthetic ? '(Synthetic) ' : ''}added`);
        router.push(`/projects/${projectId}/participants`);
      } catch (error) {
        toast.error('Failed to create participant');
      }
    }
  };
  
  const handleSurveyUpdate = (_data: Record<string, any>) => {
    // Don't update formData on every change to prevent re-renders
    // The survey manages its own state internally
    // We only need the data on completion
  };
  
  const handleAddComment = (text: string) => {
    if (!isEditing || !participantId) {
      toast.error('Comments can only be added when editing an existing participant');
      return;
    }
    
    // TODO: Implement comment addition through API
    toast.info('Comment functionality coming soon');
  };
  
  const handleLockToggle = async () => {
    if (!isEditing || !participantId || !participant) return;
    
    const isCurrentlyLocked = participant.isLocked || false;
    
    try {
      await updateParticipantMutation.mutateAsync({
        projectId,
        participantId,
        data: {
          isLocked: !isCurrentlyLocked,
          lockedAt: !isCurrentlyLocked ? new Date().toISOString() : undefined,
        } as any,
      });
      
      toast.success(`Participant ${isCurrentlyLocked ? 'unlocked' : 'locked'}`);
    } catch (error) {
      toast.error('Failed to update lock status');
    }
  };
  
  const generateRandomData = () => {
    const randomData: Record<string, any> = {};
    
    // Get survey structure to generate appropriate random data
    const surveyJson = buildSurveyJson() || defaultSurvey;
    const elements = surveyJson.pages?.[0]?.elements || [];
    
    elements.forEach((element: any) => {
      if (element.type === 'text' && element.inputType === 'number') {
        // Number fields (like age)
        if (element.name.toLowerCase().includes('age')) {
          randomData[element.name] = Math.floor(Math.random() * 60) + 18; // 18-77
        } else if (element.min !== undefined && element.max !== undefined) {
          randomData[element.name] = Math.floor(Math.random() * (element.max - element.min + 1)) + element.min;
        } else {
          randomData[element.name] = Math.floor(Math.random() * 100);
        }
      } else if (element.type === 'radiogroup' && element.choices) {
        // Select random choice from options
        const choices = element.choices.map((c: any) => typeof c === 'string' ? c : c.value || c.text);
        randomData[element.name] = choices[Math.floor(Math.random() * choices.length)];
      } else if (element.type === 'checkbox' && element.choices) {
        // Select 1-3 random choices for multiselect
        const choices = element.choices.map((c: any) => typeof c === 'string' ? c : c.value || c.text);
        const numSelections = Math.floor(Math.random() * 3) + 1;
        const shuffled = [...choices].sort(() => 0.5 - Math.random());
        randomData[element.name] = shuffled.slice(0, numSelections);
      } else if (element.type === 'date') {
        // Random date within last 50 years
        const now = new Date();
        const yearsAgo = Math.floor(Math.random() * 50);
        const randomDate = new Date(now.getFullYear() - yearsAgo, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
        randomData[element.name] = randomDate.toISOString().split('T')[0];
      } else if (element.type === 'text') {
        // Text fields - check field name for context
        const fieldName = element.name.toLowerCase();
        if (fieldName.includes('profession') || fieldName.includes('occupation')) {
          const professions = ['Doctor', 'Engineer', 'Teacher', 'Nurse', 'Lawyer', 'Designer', 'Developer', 'Manager', 'Researcher', 'Consultant'];
          randomData[element.name] = professions[Math.floor(Math.random() * professions.length)];
        } else if (fieldName.includes('name')) {
          const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'James', 'Anna'];
          const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Moore'];
          randomData[element.name] = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
        } else {
          randomData[element.name] = `Random ${element.title || element.name} ${Math.floor(Math.random() * 1000)}`;
        }
      }
    });
    
    // Update formData to trigger survey update
    setFormData(randomData);
    toast.success('Random data generated');
  };
  
  const surveyJson = buildSurveyJson();
  
  return (
    <div style={{ height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Container size='expand' className='page__container' style={{ overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column', paddingBottom: 0, flex: 1, minHeight: 0 }}>
        <Flex direction='row' gap='6' style={{ width: '100%', height: '100%', overflow: 'hidden', flex: 1, minHeight: 0 }}>
          {/* Left Column: Form */}
          <Flex direction='column' gap='0' style={{ flex: 1, maxWidth: '800px', height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <Flex direction='column' gap='2' style={{ flexShrink: 0, padding: 'var(--space-4)' }}>
              <Link 
                href={`/projects/${projectId}/participants`}
                style={{ textDecoration: 'none' }}
              >
                <Button variant='ghost' size='small' startIcon={<IconArrowLeft size={16} />}>
                  Back to Participants
                </Button>
              </Link>
              <Flex justify='between' align='center'>
                <Flex direction='column' gap='1'>
                  <Text size='6' weight='bold'>
                    {isEditing ? 'Edit Participant' : 'Add New Participant'}
                  </Text>
                  <Text size='2' color='gray'>
                    {project.name}
                  </Text>
                </Flex>
                <Flex align='center' gap='4'>
                  {isEditing && participant && (
                    <Button
                      type="button"
                      variant="outlined"
                      size="small"
                      onClick={handleLockToggle}
                      startIcon={participant.isLocked ? <IconLockOpen size={16} /> : <IconLock size={16} />}
                    >
                      {participant.isLocked ? 'Unlock' : 'Lock'}
                    </Button>
                  )}
                  {!isEditing && (
                    <>
                      <Flex align='center' gap='2'>
                        <input
                          type="checkbox"
                          checked={isSynthetic}
                          onChange={(e) => setIsSynthetic(e.target.checked)}
                          style={{ width: '16px', height: '16px' }}
                        />
                        <Text size='2' weight='medium'>Synthetic</Text>
                      </Flex>
                      {isSynthetic && (
                        <Button
                          type="button"
                          variant="outlined"
                          size="small"
                          onClick={generateRandomData}
                          startIcon={<IconSparkles size={16} />}
                        >
                          Fill Random Details
                        </Button>
                      )}
                    </>
                  )}
                </Flex>
              </Flex>
            </Flex>
            
            <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '0 var(--space-4) var(--space-8)', minHeight: 0 }}>
              <Card>
                <CardHeader>
                  <CardTitle>Demographics Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <DemographicsSurvey
                    surveyJson={surveyJson}
                    initialData={formData}
                    onComplete={handleSurveyComplete}
                    onUpdate={handleSurveyUpdate}
                  />
                  <Flex align='center' gap='2' mt='4'>
                    <Button 
                      onClick={() => router.push(`/projects/${projectId}/participants`)} 
                      variant="outlined"
                    >
                      Cancel
                    </Button>
                    <Text size='1' color='gray'>
                      Complete the form above and click Submit to save the participant.
                    </Text>
                  </Flex>
                </CardContent>
              </Card>
            </div>
          </Flex>
          
          {/* Right Column: History + Comments - Only show when editing */}
          {isEditing && participant && (
            <Flex direction='column' style={{ width: '384px', flexShrink: 0, height: '100%', overflowY: 'auto', overflowX: 'hidden', minHeight: 0 }}>
              <div style={{ paddingTop: 'var(--space-4)' }}>
                <ParticipantHistoryPanel
                  events={participant.history || []}
                  comments={participant.comments || []}
                  onAddComment={handleAddComment}
                />
              </div>
            </Flex>
          )}
        </Flex>
      </Container>
    </div>
  );
}
