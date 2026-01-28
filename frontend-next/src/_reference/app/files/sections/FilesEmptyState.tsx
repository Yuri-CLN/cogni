import { IconFile } from '@tabler/icons-react';
import { EmptyContent } from '@/components/ui';

const FilesEmptyState = () => (
  <EmptyContent
    withIconBox
    title='No files found'
    description="You haven't uploaded any files yet. Once you do, they'll appear here from all your projects."
    icon={<IconFile />}
    size='large'
    state='default'
  />
);

export default FilesEmptyState;
