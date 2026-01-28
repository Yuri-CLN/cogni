'use client';

import { Badge, Button, Card, Flex, Separator, Text } from '@radix-ui/themes';
import {
  IconDatabase,
  IconDownload,
  IconRefresh,
  IconRotate2,
  IconSettings,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import React from 'react';
import { useAppData } from '@/context/AppDataContext';
// import DataManagerPopover from '@/components/ui'
import { getStorageSize } from '@/services/mock/localStorage';

export default function DataManagerPage() {
  const { loading, stats, data, loadDemoData, resetToEmptyState, clearAllData, refreshData } =
    useAppData();

  const handleLoadDemo = async () => {
    try {
      await loadDemoData();
    } catch (error) {
      console.error('Failed to load demo data:', error);
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAllData();
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  };

  const handleResetEmpty = async () => {
    try {
      await resetToEmptyState();
    } catch (error) {
      console.error('Failed to reset:', error);
    }
  };

  const handleRefresh = async () => {
    try {
      await refreshData();
    } catch (error) {
      console.error('Failed to refresh:', error);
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
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <Flex align='center' justify='between' style={{ marginBottom: '24px' }}>
        <Flex align='center' gap='3'>
          <IconDatabase size={24} />
          <Text size='7' weight='bold'>
            Data Manager
          </Text>
        </Flex>
        {/* <DataManagerPopover /> */}
      </Flex>

      {/* Stats Overview */}
      <Card style={{ marginBottom: '24px', padding: '20px' }}>
        <Text size='4' weight='medium' style={{ marginBottom: '16px', display: 'block' }}>
          Current Statistics
        </Text>
        <Flex gap='4' wrap='wrap'>
          <Flex direction='column' align='center' gap='1'>
            <Text size='5' weight='bold' color='blue'>
              {data.organizationsCache?.organizations?.length || 0}
            </Text>
            <Text size='2' color='gray'>
              Organizations
            </Text>
          </Flex>
          <Separator orientation='vertical' size='2' />
          <Flex direction='column' align='center' gap='1'>
            <Text size='5' weight='bold' color='green'>
              {stats.projects}
            </Text>
            <Text size='2' color='gray'>
              Projects
            </Text>
          </Flex>
          <Separator orientation='vertical' size='2' />
          <Flex direction='column' align='center' gap='1'>
            <Text size='5' weight='bold' color='orange'>
              {stats.files}
            </Text>
            <Text size='2' color='gray'>
              Files
            </Text>
          </Flex>
          <Separator orientation='vertical' size='2' />
          <Flex direction='column' align='center' gap='1'>
            <Text size='5' weight='bold' color='purple'>
              {stats.translationMemory}
            </Text>
            <Text size='2' color='gray'>
              Translation Memory
            </Text>
          </Flex>
          <Separator orientation='vertical' size='2' />
          <Flex direction='column' align='center' gap='1'>
            <Text size='5' weight='bold' color='gray' suppressHydrationWarning>
              {typeof window !== 'undefined' ? formatBytes(getStorageSize()) : '0 Bytes'}
            </Text>
            <Text size='2' color='gray'>
              Storage Size
            </Text>
          </Flex>
        </Flex>
      </Card>

      {/* Recent filesQuick Actions */}
      <Card style={{ marginBottom: '24px', padding: '20px' }}>
        <Text size='4' weight='medium' style={{ marginBottom: '16px', display: 'block' }}>
          Quick Actions
        </Text>
        <Flex gap='3' wrap='wrap'>
          <Button
            onClick={() => {
              void handleLoadDemo();
            }}
            disabled={loading}
            size='3'
          >
            <IconDatabase size={16} />
            Load Demo Data
          </Button>
          <Button
            onClick={() => {
              void handleResetEmpty();
            }}
            disabled={loading}
            color='orange'
            size='3'
          >
            <IconRotate2 size={16} />
            Reset to Empty
          </Button>
          <Button
            onClick={() => {
              void handleClearAll();
            }}
            disabled={loading}
            color='red'
            size='3'
          >
            <IconTrash size={16} />
            Clear All Data
          </Button>
          <Button
            onClick={() => {
              void handleRefresh();
            }}
            disabled={loading}
            variant='outline'
            size='3'
          >
            <IconRefresh size={16} />
            Refresh Data
          </Button>
        </Flex>
      </Card>

      {/* Current State */}
      <Card style={{ marginBottom: '24px', padding: '20px' }}>
        <Text size='4' weight='medium' style={{ marginBottom: '16px', display: 'block' }}>
          Current State
        </Text>
        <Flex direction='column' gap='2'>
          <Flex align='center' justify='between'>
            <Text size='2' color='gray'>
              Loading State:
            </Text>
            <Badge color={loading ? 'orange' : 'green'}>{loading ? 'Loading...' : 'Ready'}</Badge>
          </Flex>
          <Flex align='center' justify='between'>
            <Text size='2' color='gray'>
              Current Organization:
            </Text>
            <Text size='2' weight='medium'>
              {data.organizationsCache?.currentOrganizationId || 'None selected'}
            </Text>
          </Flex>
          <Flex align='center' justify='between'>
            <Text size='2' color='gray'>
              Total Organizations:
            </Text>
            <Text size='2' weight='medium'>
              {data.organizationsCache?.organizations?.length || 0}
            </Text>
          </Flex>
          <Flex align='center' justify='between'>
            <Text size='2' color='gray'>
              Total Projects:
            </Text>
            <Text size='2' weight='medium'>
              {data.projectsCache?.projects?.length || 0}
            </Text>
          </Flex>
          <Flex align='center' justify='between'>
            <Text size='2' color='gray'>
              Total Files:
            </Text>
            <Text size='2' weight='medium'>
              {data.files.length}
            </Text>
          </Flex>
          <Flex align='center' justify='between'>
            <Text size='2' color='gray'>
              Total TM Files:
            </Text>
            <Text size='2' weight='medium'>
              {data.translationMemoryFiles.length}
            </Text>
          </Flex>
        </Flex>
      </Card>

      {/* Advanced Tools */}
      <Card style={{ padding: '20px' }}>
        <Flex align='center' justify='between' style={{ marginBottom: '16px' }}>
          <Text size='4' weight='medium'>
            Advanced Tools
          </Text>
          <Flex gap='2'>
            <Button variant='outline' size='2'>
              <IconDownload size={14} />
              Export
            </Button>
            <Button variant='outline' size='2'>
              <IconUpload size={14} />
              Import
            </Button>
            <Button variant='outline' size='2'>
              <IconSettings size={14} />
              Settings
            </Button>
          </Flex>
        </Flex>

        <Text size='2' color='gray' style={{ marginBottom: '12px', display: 'block' }}>
          Use the Data Manager popover (top right) for detailed data management operations including
          JSON import/export, simulation settings, and advanced data manipulation tools.
        </Text>

        <details style={{ marginTop: '16px' }}>
          <summary style={{ cursor: 'pointer', marginBottom: '12px' }}>
            <Text size='3' weight='medium'>
              View Raw Data (JSON)
            </Text>
          </summary>
          <pre
            style={{
              fontSize: '11px',
              background: '#f8f9fa',
              padding: '12px',
              borderRadius: '6px',
              overflow: 'auto',
              maxHeight: '400px',
              border: '1px solid #e1e5e9',
            }}
          >
            {JSON.stringify(data, null, 2)}
          </pre>
        </details>
      </Card>
    </div>
  );
}
