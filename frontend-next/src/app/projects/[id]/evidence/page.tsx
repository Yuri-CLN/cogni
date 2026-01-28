'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconArrowLeft } from '@tabler/icons-react';
import { useProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import { Card, CardContent, Container, EmptyContent, Flex, Button, Text } from '@/components/ui';

export default function EvidencePage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const { data: project, isLoading, error } = useProject(projectId);

  const handleBack = () => {
    router.push(`/projects/${projectId}`);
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
    <Container size='expand' className='page__container' pb='6'>
      <Flex direction='column' gap='4'>
        <Flex align='center' gap='2'>
          <Button variant='ghost' size='small' onClick={handleBack} startIcon={<IconArrowLeft size={16} />}>
            Back to Project
          </Button>
        </Flex>
        <Flex direction='column' gap='2'>
          <Text size='6' weight='bold'>
            Manage Evidence
          </Text>
          <Text size='2' color='gray'>
            {project.name}
          </Text>
        </Flex>

        <Card>
          <CardContent className='p-6'>
            <Text color='gray'>Evidence management functionality coming soon...</Text>
          </CardContent>
        </Card>
      </Flex>
    </Container>
  );
}
