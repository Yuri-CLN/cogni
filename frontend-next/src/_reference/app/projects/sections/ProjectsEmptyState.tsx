import { IconFolder } from '@tabler/icons-react';
import { CreateProjectButton } from '@/components/CreateProjectButton';
import { EmptyContent } from '@/components/ui';

const ProjectsEmptyState = () => (
  <EmptyContent
    withIconBox
    variant='outlined'
    title='No projects yet'
    description="Start by creating your first project. You'll be able to upload files, track progress, and manage translations — all in one place."
    icon={<IconFolder />}
    size='large'
    state='default'
  >
    <CreateProjectButton />
  </EmptyContent>
);

export default ProjectsEmptyState;
