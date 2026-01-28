'use client';

import { IconPlus } from '@tabler/icons-react';
import React from 'react';
import { Button, type ButtonVariant, CreateProjectModal } from '@/components/ui';
import { useCreateProjectModal } from '@/hooks/useCreateProjectModal';

interface CreateProjectButtonProps {
  variant?: ButtonVariant;
  size?: 'small' | 'medium' | 'large';
  children?: React.ReactNode;
  className?: string;
}

export const CreateProjectButton: React.FC<CreateProjectButtonProps> = ({
  variant = 'contained',
  size = 'medium',
  children = 'Add Project',
  className,
}) => {
  const { isOpen, openModal, setIsOpen } = useCreateProjectModal();

  const handleProjectCreated = () => {
    // The context will automatically update the projects list
    // No need for router.refresh() since we're using client-side state
    console.log('Project created successfully');
  };

  return (
    <>
      <Button
        variant={variant}
        color='secondary'
        size={size}
        startIcon={<IconPlus />}
        onClick={openModal}
        className={className}
      >
        {children}
      </Button>

      <CreateProjectModal
        open={isOpen}
        onOpenChange={setIsOpen}
        onProjectCreated={handleProjectCreated}
      />
    </>
  );
};
