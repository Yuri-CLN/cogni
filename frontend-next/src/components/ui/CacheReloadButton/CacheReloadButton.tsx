'use client';

import { IconRotate } from '@tabler/icons-react';
import { useParams, usePathname } from 'next/navigation';
import React, { useState } from 'react';
import { Button, Tooltip } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';

interface CacheReloadButtonProps {
  className?: string;
  size?: 'xsmall' | 'small' | 'medium' | 'large';
  variant?: 'text' | 'surface' | 'outlined';
  onReloadComplete?: () => void;
}

export const CacheReloadButton: React.FC<CacheReloadButtonProps> = ({
  className,
  size = 'small',
  variant = 'text',
  onReloadComplete,
}) => {
  const [isReloading, setIsReloading] = useState(false);
  const { refreshData, refreshProjects } = useAppData();
  const params = useParams();
  const pathname = usePathname();

  const handleReload = async () => {
    if (isReloading) return;

    setIsReloading(true);

    try {
      // Check if we're on a specific project page
      const isProjectPage = pathname?.startsWith('/projects/') && params?.id;

      if (isProjectPage) {
        // Reload current project cache
        console.log('🔄 Reloading project cache for project:', params.id);

        // Clear project assignments cache
        const { clearProjectAssignmentsCache } = await import('@/services/assignments.service');
        await clearProjectAssignmentsCache(params.id as string);

        // Refresh projects to update the current project
        await refreshProjects();

        console.log('✅ Project cache reloaded');
      } else {
        // Reload all projects cache
        console.log('🔄 Reloading all projects cache');
        await refreshProjects();
        console.log('✅ All projects cache reloaded');
      }

      // Also refresh general data
      await refreshData();

      // Call the completion callback if provided
      if (onReloadComplete) {
        onReloadComplete();
      }
    } catch (error) {
      console.error('Error reloading cache:', error);
    } finally {
      setIsReloading(false);
    }
  };

  const tooltipText =
    pathname?.startsWith('/projects/') && params?.id
      ? 'Reload current project cache'
      : 'Reload projects cache';

  return (
    <Tooltip content={tooltipText}>
      <Button
        isIconOnly
        variant={variant}
        size={size}
        className={className}
        onClick={() => {
          void handleReload();
        }}
        disabled={isReloading}
        aria-label={tooltipText}
      >
        <IconRotate
          className={isReloading ? 'animate-spin' : ''}
          style={{
            animation: isReloading ? 'spin 1s linear infinite' : undefined,
          }}
        />
      </Button>
    </Tooltip>
  );
};

// Add CSS for spin animation if not already available
const style = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  .animate-spin {
    animation: spin 1s linear infinite;
  }
`;

// Inject the style if it doesn't exist
if (typeof document !== 'undefined' && !document.getElementById('cache-reload-styles')) {
  const styleElement = document.createElement('style');
  styleElement.id = 'cache-reload-styles';
  styleElement.textContent = style;
  document.head.appendChild(styleElement);
}
