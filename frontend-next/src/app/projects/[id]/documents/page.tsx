'use client';

import { useParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Button,
  Card,
  CardContent,
  Container,
  EmptyContent,
  Flex,
  Text,
} from '@/components/ui';
import { useProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import { toast } from '@/hooks/use-toast';
import { FileDropzone } from '@/components/Shared/FileDropzone';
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

export default function DocumentsPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const projectId = params.id as string;
  const currentSection = useProjectSection();

  const { data: project, isLoading, error } = useProject(projectId);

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

  const handleConceptDocumentUpload = (file: File) => {
    // TODO: Implement document upload
    toast.info('Document upload coming soon');
  };

  const handleSupportingDocumentsUpload = (file: File) => {
    // TODO: Implement document upload
    toast.info('Document upload coming soon');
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
          description='The project you are looking for does not exist or has been deleted.'
          state='error'
        >
          <Link href='/projects'>
            <Button variant='outlined'>Back to Projects</Button>
          </Link>
        </EmptyContent>
      </Container>
    );
  }

  return (
    <Flex
      direction='column'
      style={{ overflowX: 'hidden', width: '100%', maxWidth: '100vw', flex: 1 }}
      className='project-documents__page'
    >
      <Card isPanel size='small' disablePadding className='project-documents__card' style={{ flex: 1 }}>
        <ProjectHeader 
          project={project} 
          onBack={handleBack}
          currentSection={currentSection}
          onSectionChange={handleSectionChange}
        />
        <CardContent>
          <Flex direction='column' gap='6' className='project-documents__content'>
            <Flex direction='column' gap='4'>
              <Flex direction='column' gap='2'>
                <Text size='large' weight='bold'>
                  Concept Elaboration Document
                </Text>
                <Text size='small' color='gray'>
                  No document uploaded
                </Text>
              </Flex>
              <FileDropzone
                accept='.docx,.pdf'
                maxSize={10 * 1024 * 1024}
                onFile={handleConceptDocumentUpload}
                onError={(msg) => toast.error(msg)}
              />
            </Flex>

            <Flex direction='column' gap='4'>
              <Flex direction='column' gap='2'>
                <Text size='large' weight='bold'>
                  Supporting Documents
                </Text>
              </Flex>
              <FileDropzone
                accept='.pdf,.docx'
                maxSize={10 * 1024 * 1024}
                onFile={handleSupportingDocumentsUpload}
                onError={(msg) => toast.error(msg)}
              />
            </Flex>
          </Flex>
        </CardContent>
      </Card>
    </Flex>
  );
}
