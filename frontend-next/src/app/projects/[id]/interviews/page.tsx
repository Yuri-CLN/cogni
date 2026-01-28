'use client';

import { useMemo } from 'react';
import { useParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { IconPlus, IconEdit } from '@tabler/icons-react';
import { useProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import { useParticipants } from '@/services/queriesFn/cogdebriefParticipantsFn';
import { useInterviews } from '@/hooks/useInterviews';
import { getStoredData, STORAGE_KEYS } from '@/lib/storage';
import type { InterviewGuide } from '@/types/projects';
import { Badge, Button, Card, CardContent, Container, EmptyContent, Flex, Text, Table } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { ProjectHeader } from '../_components/ProjectHeader';

type ProjectSection = 'overview' | 'setup' | 'participants';

function useProjectSection(): ProjectSection {
  const pathname = usePathname();
  const sections: ProjectSection[] = ['overview', 'setup', 'participants'];
  
  const currentSection = sections.find(section => 
    pathname.includes(`/${section}`)
  ) || 'overview';
  
  return currentSection;
}

const INTERVIEW_STATUS_COLORS: Record<string, 'blue' | 'yellow' | 'green' | 'red' | 'gray'> = {
  scheduled: 'blue',
  in_progress: 'yellow',
  completed: 'green',
  cancelled: 'red',
};

export default function InterviewsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const currentSection = useProjectSection();

  const { data: project, isLoading: projectLoading } = useProject(projectId);
  const { data: participants = [], isLoading: participantsLoading } = useParticipants(projectId);
  const { interviews, createInterview, getInterviewByParticipant } = useInterviews(projectId);

  // Get active interview guide
  const activeGuide = useMemo(() => {
    if (!projectId) return null;
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, []);
    return guides.find(g => g.projectId === projectId && g.isActive) || null;
  }, [projectId]);

  // Check if we can conduct interviews (need participants and guide)
  const canConductInterviews = participants.length > 0 && activeGuide !== null;

  // Get interview data for each participant
  const participantInterviews = useMemo(() => {
    return participants.map(participant => {
      const interview = getInterviewByParticipant(participant.id);
      return {
        participant,
        interview,
      };
    });
  }, [participants, interviews, getInterviewByParticipant]);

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

  const handleStartInterview = (participantId: string) => {
    if (!activeGuide) return;
    const newInterview = createInterview(participantId, activeGuide.id);
    router.push(`/projects/${projectId}/interviews/${newInterview.id}`);
  };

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
              <Button variant='outlined'>Back to Projects</Button>
            </Link>
          }
        />
      </Container>
    );
  }

  if (!canConductInterviews) {
    return (
      <Flex
        direction='column'
        style={{ overflowX: 'hidden', width: '100%', maxWidth: '100vw', flex: 1 }}
        className='project-interviews__page'
      >
        <Card isPanel size='small' disablePadding className='project-interviews__card' style={{ flex: 1 }}>
          <ProjectHeader 
            project={project} 
            onBack={handleBack}
            currentSection={currentSection}
            onSectionChange={handleSectionChange}
          />
          <CardContent className='p-6'>
            <Flex direction='column' align='center' gap='4' py='8'>
              <Text color='gray'>
                {!activeGuide && 'Interview guide must be designed before conducting interviews.'}
                {activeGuide && participants.length === 0 && 'Participants must be registered before conducting interviews.'}
              </Text>
              {!activeGuide && (
                <Link href={`/projects/${projectId}/interview-guide`}>
                  <Button>Design Interview Guide</Button>
                </Link>
              )}
              {activeGuide && participants.length === 0 && (
                <Link href={`/projects/${projectId}/participants`}>
                  <Button>Add Participants</Button>
                </Link>
              )}
            </Flex>
          </CardContent>
        </Card>
      </Flex>
    );
  }

  return (
    <Flex
      direction='column'
      style={{ overflowX: 'hidden', width: '100%', maxWidth: '100vw', flex: 1 }}
      className='project-interviews__page'
    >
      <Card isPanel size='small' disablePadding className='project-interviews__card' style={{ flex: 1 }}>
        <ProjectHeader 
          project={project} 
          onBack={handleBack}
          currentSection={currentSection}
          onSectionChange={handleSectionChange}
        />
        <CardContent className='p-6'>
          <Flex direction='column' gap='4'>
            <Text size='large' weight='bold'>
              Interviews
            </Text>

            {participantsLoading ? (
              <Text color='gray'>Loading participants...</Text>
            ) : participantInterviews.length === 0 ? (
              <EmptyContent
                title='No participants available'
                description='Add participants to start conducting interviews.'
                actions={
                  <Link href={`/projects/${projectId}/participants`}>
                    <Button>Add Participants</Button>
                  </Link>
                }
              />
            ) : (
              <Table.Root columns='1fr 120px 150px 150px 150px' size='medium' variant='ghost' noScrollArea>
                <Table.Header>
                  <Table.Row>
                    <Table.HeaderCell>Participant</Table.HeaderCell>
                    <Table.HeaderCell>Status</Table.HeaderCell>
                    <Table.HeaderCell>Scheduled Date</Table.HeaderCell>
                    <Table.HeaderCell>Conducted Date</Table.HeaderCell>
                    <Table.HeaderCell>Actions</Table.HeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {participantInterviews.map(({ participant, interview }) => (
                    <Table.Row key={participant.id}>
                      <Table.Cell>
                        <Flex align='center' gap='2'>
                          <Text weight='medium'>{participant.codedId}</Text>
                          {participant.isSynthetic && (
                            <Text size='1' style={{ 
                              padding: '2px 8px', 
                              borderRadius: '12px', 
                              backgroundColor: 'var(--purple-3)',
                              color: 'var(--purple-11)'
                            }}>
                              Synthetic
                            </Text>
                          )}
                        </Flex>
                      </Table.Cell>
                      <Table.Cell>
                        {interview ? (
                          <Badge
                            variant='soft'
                            color={INTERVIEW_STATUS_COLORS[interview.status] || 'gray'}
                            size='small'
                          >
                            {interview.status.replace('_', ' ')}
                          </Badge>
                        ) : (
                          <Badge variant='soft' color='gray' size='small'>
                            Not started
                          </Badge>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        <Text size='2' color='gray'>
                          {interview?.scheduledDate ? formatDate(interview.scheduledDate) : '-'}
                        </Text>
                      </Table.Cell>
                      <Table.Cell>
                        <Text size='2' color='gray'>
                          {interview?.conductedDate ? formatDate(interview.conductedDate) : '-'}
                        </Text>
                      </Table.Cell>
                      <Table.Cell>
                        {interview ? (
                          <Link href={`/projects/${projectId}/interviews/${interview.id}`}>
                          <Button variant='outlined' size='small' startIcon={<IconEdit size={16} />}>
                            {interview.status === 'completed' ? 'View' : 'Continue'}
                          </Button>
                          </Link>
                        ) : (
                          <Button 
                            variant='outlined' 
                            size='small'
                            startIcon={<IconPlus size={16} />}
                            onClick={() => handleStartInterview(participant.id)}
                          >
                            Start Interview
                          </Button>
                        )}
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            )}
          </Flex>
        </CardContent>
      </Card>
    </Flex>
  );
}
