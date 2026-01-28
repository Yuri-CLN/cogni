'use client';

import clsx from 'clsx';
import { IconArrowRight } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import React from 'react';
import { Button, Card, Heading } from '@/components/ui';

interface ProjectCardProps {
  id?: string;
  name: string;
  onMenuClick?: (event: React.MouseEvent) => void;
  onClick?: () => void;
  className?: string;
  cardType?: 'default' | 'tm' | 'projects' | 'files' | 'translations';
}

const ProjectIcon = () => (
  <svg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'>
    <path
      d='M6.60791 2.49951C6.88242 2.50093 7.15271 2.57082 7.39404 2.70166C7.63522 2.83246 7.84077 3.02039 7.9917 3.24951L8.67529 4.24951C8.82619 4.47866 9.03081 4.66751 9.27197 4.79834C9.51327 4.92917 9.78363 4.99808 10.0581 4.99951H16.6665C17.1085 4.99951 17.5327 5.17525 17.8452 5.48779C18.1578 5.80035 18.3335 6.22449 18.3335 6.6665V14.9995C18.3335 15.4415 18.1577 15.8657 17.8452 16.1782C17.5327 16.4908 17.1085 16.6665 16.6665 16.6665H3.3335C2.41683 16.6665 1.6665 15.9162 1.6665 14.9995V4.1665C1.66651 3.72449 1.84223 3.30035 2.15479 2.98779C2.46733 2.67533 2.89155 2.49951 3.3335 2.49951H6.60791Z'
      fill='currentColor'
    />
  </svg>
);

/**
 * ProjectCard component for displaying a project in the grid.
 */
const ProjectCard: React.FC<ProjectCardProps> = ({
  id,
  name,
  cardType = 'default',
  onMenuClick,
  onClick,
  className,
}) => {
  const router = useRouter();

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    } else if (id) {
      router.push(`/cogdebrief/projects/${id}`);
    }
  };

  const handleMenuClick = (event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent card click when clicking menu button
    if (onMenuClick) {
      onMenuClick(event);
    } else if (id) {
      router.push(`/cogdebrief/projects/${id}`);
    }
  };

  return (
    <Card
      variant='classic'
      className={clsx('project-card', `project-card--${cardType}`, className)}
      onClick={handleCardClick}
      style={{ cursor: 'pointer' }}
    >
      <div className='project-card__icon'>
        <ProjectIcon />
      </div>
      <Heading truncate size='h6' color='primary' className='project-card__name'>
        {name}
      </Heading>
      <Button
        isIconOnly
        size='medium'
        variant='text'
        className='project-card__menu-button'
        onClick={handleMenuClick}
      >
        <IconArrowRight />
      </Button>
    </Card>
  );
};

export { ProjectCard };
