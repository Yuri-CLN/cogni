'use client';

import {
  IconDatabase,
  IconDownload,
  IconExternalLink,
  IconEye,
  IconEyeOff,
  IconRotate,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import Link from 'next/link';
import React, { useState } from 'react';
import { Badge, Button, Dialog, Flex, Popover, Separator, Text, TextArea } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { exportDataAsJson, getStorageSize, importDataFromJson } from '@/services/mock/localStorage';

interface DataManagerPopoverProps {
  className?: string;
}

const DataManagerPopover: React.FC<DataManagerPopoverProps> = ({ className }) => {
  const {
    loading,
    stats,
    loadDemoData,
    resetToEmptyState,
    clearAllData,
    refreshData,
    saveCurrentStateAsDemoData,
    setSimulationConfig,
  } = useAppData();

  const [showJson, setShowJson] = useState(false);
  const [jsonData, setJsonData] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [simulationSettings, setSimulationSettings] = useState({
    delayMs: 500,
    errorRate: 0,
    serverDown: false,
  });

  const handleExportJson = () => {
    const exported = exportDataAsJson();
    setJsonData(exported);
    setShowJson(true);
  };

  const handleImportJson = () => {
    setImportError(null);

    if (!jsonData.trim()) {
      setImportError('JSON data is empty');
      return;
    }

    const result = importDataFromJson(jsonData);

    if (result.success) {
      setShowJson(false);
      refreshData();
    } else {
      setImportError(result.error || 'Import failed');
    }
  };

  const handleLoadDemoData = async () => {
    try {
      await loadDemoData();
    } catch (error) {
      console.error('Failed to load demo data:', error);
    }
  };

  const handleResetToEmpty = async () => {
    try {
      await resetToEmptyState();
    } catch (error) {
      console.error('Failed to reset data:', error);
    }
  };

  const handleClearAllData = async () => {
    try {
      await clearAllData();
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  };

  const handleSaveCurrentStateAsDemoData = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to save the current state as new demo data?\n\n' +
        'This will:\n' +
        '• Generate a new TypeScript file with current data\n' +
        '• Download the file for manual replacement\n' +
        '• This action cannot be undone\n\n' +
        'Continue?',
    );

    if (!confirmed) {
      return;
    }

    try {
      await saveCurrentStateAsDemoData();
      alert('Current state has been saved as demo data! The TypeScript file has been downloaded.');
    } catch (error) {
      console.error('Failed to save current state as demo data:', error);
      alert('Failed to save current state as demo data. Please check the console for details.');
    }
  };

  const handleDownloadJson = () => {
    const exported = exportDataAsJson();
    const blob = new Blob([exported], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cliniphai-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setJsonData(content);
      setShowJson(true);
    };
    reader.readAsText(file);
  };

  const handleSimulationChange = (
    key: keyof typeof simulationSettings,
    value: number | boolean,
  ) => {
    const newSettings = { ...simulationSettings, [key]: value };
    setSimulationSettings(newSettings);
    setSimulationConfig(newSettings);
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <>
      <Popover.Root>
        <Popover.Trigger>
          <Button size='xsmall' variant='surface' className={className} isIconOnly>
            <IconDatabase />
          </Button>
        </Popover.Trigger>

        <Popover.Content size='large' style={{ width: '400px' }}>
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
                Current Statistics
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

            {/* Data Actions */}
            <Flex direction='column' gap='2'>
              <Text size='2' weight='medium'>
                Data Actions (No Confirmation)
              </Text>
              <Flex direction='column' gap='2'>
                <Button
                  variant='surface'
                  size='small'
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLoadDemoData();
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
                    e.stopPropagation();
                    handleResetToEmpty();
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
                    e.stopPropagation();
                    handleClearAllData();
                  }}
                  disabled={loading}
                >
                  <IconTrash />
                  Clear All Data
                </Button>

                <Button
                  variant='surface'
                  size='small'
                  color='success'
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSaveCurrentStateAsDemoData();
                  }}
                  disabled={loading}
                >
                  <IconDatabase />
                  Save as Demo Data
                </Button>
              </Flex>
            </Flex>

            <Separator />

            {/* Import/Export */}
            <Flex direction='column' gap='2'>
              <Text size='2' weight='medium'>
                Import/Export
              </Text>
              <Flex gap='2'>
                <Button variant='outlined' size='small' onClick={handleDownloadJson}>
                  <IconDownload />
                  Export
                </Button>

                <Button
                  variant='outlined'
                  size='small'
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <IconUpload />
                  Import
                </Button>

                <Button variant='outlined' size='small' onClick={handleExportJson}>
                  {showJson ? <IconEyeOff /> : <IconEye />}
                  View JSON
                </Button>
              </Flex>

              <input
                id='file-upload'
                type='file'
                accept='.json'
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
            </Flex>

            <Separator />

            {/* Simulation Settings */}
            <Flex direction='column' gap='2'>
              <Text size='2' weight='medium'>
                Simulation Settings
              </Text>

              <Flex direction='column' gap='2'>
                <Flex align='center' justify='between'>
                  <Text size='2'>Delay (ms):</Text>
                  <input
                    type='number'
                    value={simulationSettings.delayMs}
                    onChange={(e) =>
                      handleSimulationChange('delayMs', parseInt(e.target.value) || 0)
                    }
                    style={{
                      width: '80px',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid #ccc',
                    }}
                  />
                </Flex>

                <Flex align='center' justify='between'>
                  <Text size='2'>Error Rate (0-1):</Text>
                  <input
                    type='number'
                    step='0.1'
                    min='0'
                    max='1'
                    value={simulationSettings.errorRate}
                    onChange={(e) =>
                      handleSimulationChange('errorRate', parseFloat(e.target.value) || 0)
                    }
                    style={{
                      width: '80px',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid #ccc',
                    }}
                  />
                </Flex>

                <Flex align='center' justify='between'>
                  <Text size='2'>Server Down:</Text>
                  <input
                    type='checkbox'
                    checked={simulationSettings.serverDown}
                    onChange={(e) => handleSimulationChange('serverDown', e.target.checked)}
                  />
                </Flex>
              </Flex>
            </Flex>
          </Flex>
        </Popover.Content>
      </Popover.Root>

      {/* JSON Editor Dialog */}
      <Dialog.Root open={showJson} onOpenChange={setShowJson}>
        <Dialog.Content size='large' style={{ maxWidth: '800px', maxHeight: '80vh' }}>
          <Dialog.Title>JSON Data Editor</Dialog.Title>
          <Dialog.Description>
            View and edit the application data in JSON format. Be careful when making changes.
          </Dialog.Description>

          <Flex direction='column' gap='3' style={{ marginTop: '16px' }}>
            <TextArea
              value={jsonData}
              onChange={(e) => setJsonData(e.target.value)}
              placeholder='JSON data will appear here...'
              style={{
                minHeight: '400px',
                fontFamily: 'monospace',
                fontSize: '12px',
                resize: 'vertical',
              }}
            />

            {importError && (
              <Text size='2' color='red'>
                Error: {importError}
              </Text>
            )}

            <Flex gap='2' justify='end'>
              <Dialog.Close>
                <Button variant='surface' color='secondary'>
                  Cancel
                </Button>
              </Dialog.Close>

              <Button onClick={handleImportJson} disabled={!jsonData.trim()}>
                Import Data
              </Button>
            </Flex>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};

export { DataManagerPopover };
