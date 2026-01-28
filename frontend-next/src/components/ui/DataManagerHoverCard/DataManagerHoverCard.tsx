'use client';

import { IconDatabase, IconExternalLink, IconRotate, IconTrash } from '@tabler/icons-react';
import Link from 'next/link';
import React from 'react';
import {
  Badge,
  Button,
  Flex,
  HoverCardContent,
  HoverCardRoot,
  HoverCardTrigger,
  Separator,
  Text,
} from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { getStorageSize } from '@/services/mock/localStorage';

interface DataManagerHoverCardProps {
  className?: string;
}

const DataManagerHoverCard: React.FC<DataManagerHoverCardProps> = ({ className }) => {
  const { loading, stats, loadDemoData, resetToEmptyState, clearAllData } = useAppData();

  const handleLoadDemo = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      await loadDemoData();
    } catch (error) {
      console.error('Failed to load demo data:', error);
    }
  };

  const handleResetEmpty = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      await resetToEmptyState();
    } catch (error) {
      console.error('Failed to reset:', error);
    }
  };

  const handleClearAll = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      await clearAllData();
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <HoverCardRoot>
      <HoverCardTrigger>
        <div
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
          style={{ display: 'inline-block' }}
        >
          <Button size='xsmall' variant='surface' className={className} isIconOnly>
            <IconExternalLink />
          </Button>
        </div>
      </HoverCardTrigger>

      <HoverCardContent size='3' style={{ width: '320px' }}>
        <Flex direction='column' gap='3'>
          {/* Header */}
          <Flex align='center' justify='between'>
            <Flex align='center' gap='2'>
              <IconDatabase size={16} />
              <Text size='3' weight='bold'>
                Data Management
              </Text>
            </Flex>
            <Link href='/data-manager' onClick={(e) => e.stopPropagation()}>
              <Button variant='surface' size='xsmall' isIconOnly>
                <IconExternalLink />
              </Button>
            </Link>
          </Flex>

          {/* Stats */}
          <Flex direction='column' gap='2'>
            <Text size='2' color='gray'>
              Quick Stats
            </Text>
            <Flex gap='2' wrap='wrap'>
              <Badge color='blue'>Projects: {stats.projects}</Badge>
              <Badge color='green'>Files: {stats.files}</Badge>
              <Badge color='purple'>TM: {stats.translationMemory}</Badge>
              <Badge color='gray' suppressHydrationWarning>
                Size: {typeof window !== 'undefined' ? formatBytes(getStorageSize()) : '0 Bytes'}
              </Badge>
            </Flex>
          </Flex>

          <Separator />

          {/* Quick Actions */}
          <Flex direction='column' gap='2'>
            <Text size='2' weight='medium'>
              Quick Actions
            </Text>
            <Flex direction='column' gap='2'>
              <Button
                variant='surface'
                size='small'
                onClick={(e) => {
                  void handleLoadDemo(e);
                }}
                disabled={loading}
              >
                <IconDatabase />
                Load Demo Data
              </Button>

              <Button
                variant='surface'
                size='small'
                color='warning'
                onClick={(e) => {
                  void handleResetEmpty(e);
                }}
                disabled={loading}
              >
                <IconRotate />
                Reset to Empty
              </Button>

              <Button
                variant='surface'
                size='small'
                color='destructive'
                onClick={(e) => {
                  void handleClearAll(e);
                }}
                disabled={loading}
              >
                <IconTrash />
                Clear All Data
              </Button>
            </Flex>
          </Flex>

          <Separator />

          <Text size='1' color='gray'>
            Hover to see quick actions. Click the arrow to open full page.
          </Text>
        </Flex>
      </HoverCardContent>
    </HoverCardRoot>
  );
};

export { DataManagerHoverCard };
