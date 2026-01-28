'use client';

import FilesEmptyState from './sections/FilesEmptyState';
import FilesTable from './sections/FilesTable';
import { Container, PageHeader, Section } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAppData } from '@/context/AppDataContext';
import { useRouteGuard } from '@/hooks/useRouteGuard';

export default function FilesPage() {
  useRouteGuard(ROUTES.FILES);

  const { files, stats } = useAppData();
  const hasFiles = files && files.length > 0;

  return (
    <Section size='xsmall' className='page__section'>
      <Container size='expand' className='page__container'>
        <PageHeader title={`All files (${stats.files})`} divider />
        {hasFiles ? <FilesTable /> : <FilesEmptyState />}
      </Container>
    </Section>
  );
}
