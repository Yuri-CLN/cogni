'use client';

import { useParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Button,
  Card,
  Container,
  EmptyContent,
  Flex,
  Loader,
  Text,
} from '@/components/ui';
import { useProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import { useParticipants } from '@/services/queriesFn/cogdebriefParticipantsFn';
import { ProjectHeader } from './_components/ProjectHeader';
import { ProjectOverviewTab } from './_components/ProjectOverviewTab';

type ProjectSection = 'overview' | 'setup' | 'participants';

function useProjectSection(): ProjectSection {
  const pathname = usePathname();
  const sections: ProjectSection[] = ['overview', 'setup', 'participants'];
  
  const currentSection = sections.find(section => 
    pathname.includes(`/${section}`)
  ) || 'overview';
  
  return currentSection;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const projectId = params.id as string;
  const currentSection = useProjectSection();

  const { data: project, isLoading, error } = useProject(projectId);
  const { data: participants = [] } = useParticipants(projectId);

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

  if (isLoading) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <EmptyContent
          icon={<Loader size='lg' />}
          title='Loading project...'
          state='info'
          size='small'
          disableAnimation
        />
      </Container>
    );
  }

  if (error || !project) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <Flex direction='column' align='center' gap='4' py='12'>
          <EmptyContent
            title={error ? 'Error loading project' : 'Project not found'}
            description={error?.message || 'The project you are looking for does not exist.'}
            state='error'
            actions={
              <Link href='/projects'>
                <Button variant='outlined'>Back to Projects</Button>
              </Link>
            }
          />
        </Flex>
      </Container>
    );
  }

  return (
    <Flex
      direction='column'
      style={{ overflowX: 'hidden', width: '100%', maxWidth: '100vw', flex: 1 }}
      className='project-detail__page'
    >
      <Card isPanel size='small' disablePadding className='project-detail__card' style={{ flex: 1 }}>
        <ProjectHeader 
          project={project} 
          onBack={handleBack}
          currentSection={currentSection}
          onSectionChange={handleSectionChange}
        />
        <ProjectOverviewTab project={project} participantsCount={participants.length} />
      </Card>
    </Flex>
  );
}
