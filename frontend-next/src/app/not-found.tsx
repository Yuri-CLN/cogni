import { IconAlertCircle } from '@tabler/icons-react';
import { EmptyContent } from '@/components/ui';

export default function NotFound() {
  return (
    <EmptyContent
      withIconBox
      title='Page Not Found'
      description='Sorry, the page you are looking for does not exist or has been moved.'
      icon={<IconAlertCircle />}
      state='error'
      size='large'
    />
  );
}
