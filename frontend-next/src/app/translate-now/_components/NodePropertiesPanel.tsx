'use client';

import { useCallback, useEffect, useState } from 'react';
import { IconChevronDown, IconChevronRight, IconDownload } from '@tabler/icons-react';
import {
  Button,
  Flex,
  MultiSelect,
  Select,
  Switch,
  Tabs,
  Text,
} from '@/components/ui';
import type { TranslateNowFile, TranslateNowTask } from '../types';
import { needsOcr } from '../constants';
import { getAvailableNextTaskTypes } from '../flowUtils';
import { IMPORT_TARGET_FORMATS, OCR_ENGINE_MODELS, TRANSLATION_ENGINES } from '../constants';
import styles from '../translate-now.module.scss';

interface NodePropertiesPanelProps {
  file: TranslateNowFile;
  node: 'file' | TranslateNowTask;
  onRunTask: (taskId: string) => void;
  onAddTask: (type: 'convert' | 'import' | 'translation', parentTaskId: string | null) => void;
  onOcrModelChange: (taskId: string, model: string) => void;
  onImportTargetFormatChange: (taskId: string, format: 'markdown' | 'html') => void;
  onTranslationParamsChange: (
    taskId: string,
    params: { targetLanguage?: string; engines?: string[]; humanInTheLoop?: boolean }
  ) => void;
  onLanguageChange: (language: string) => void;
  localeOptions: Array<{ value: string; label: string }>;
  localeOptionsLoading: boolean;
}

export function NodePropertiesPanel({
  file,
  node,
  onRunTask,
  onAddTask,
  onOcrModelChange,
  onImportTargetFormatChange,
  onTranslationParamsChange,
  onLanguageChange,
  localeOptions,
  localeOptionsLoading,
}: NodePropertiesPanelProps) {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const ocrRequired = needsOcr(ext);

  // File node
  if (node === 'file') {
    return (
      <Flex direction='column' gap='4'>
        <Text weight='medium' size='small'>
          {file.name}
        </Text>
        <Flex direction='column' gap='2'>
          <Flex gap='2' align='center'>
            <Text size='xsmall' color='gray' style={{ minWidth: 90 }}>
              ~ wordcount:
            </Text>
            <Text size='xsmall'>{file.wordCount != null ? file.wordCount.toLocaleString() : '…'}</Text>
          </Flex>
          <Flex gap='2' align='center'>
            <Text size='xsmall' color='gray' style={{ minWidth: 90 }}>
              File type:
            </Text>
            <Text size='xsmall'>{file.fileType}</Text>
          </Flex>
          <Flex gap='2' align='center'>
            <Text size='xsmall' color='gray' style={{ minWidth: 90 }}>
              OCR required:
            </Text>
            <Text size='xsmall'>{ocrRequired ? 'Yes' : 'No'}</Text>
          </Flex>
        </Flex>
        <Flex gap='2' wrap='wrap'>
          {getAvailableNextTaskTypes('file', file).map((type) => (
            <Button
              key={type}
              variant='soft'
              size='small'
              onClick={() => onAddTask(type, null)}
            >
              + {type}
            </Button>
          ))}
        </Flex>
        <Select
          label='Language'
          value={file.language}
          onValueChange={onLanguageChange}
          options={localeOptions}
          placeholder={localeOptionsLoading ? 'Loading...' : 'Select language'}
          disabled={localeOptionsLoading}
        />
      </Flex>
    );
  }

  // Task node
  const task = node;
  const isRunning = task.isRunning ?? false;
  const isComplete = task.status === 'complete';
  const packagesChronological = [...task.outputPackages].sort(
    (a, b) => new Date(b.runAt).getTime() - new Date(a.runAt).getTime()
  );
  const mostRecentId = packagesChronological[0]?.id ?? null;
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setExpandedIds(new Set());
  }, [task.id]);

  const handleRun = useCallback(() => onRunTask(task.id), [task.id, onRunTask]);

  const togglePackage = useCallback((pkgId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(pkgId)) next.delete(pkgId);
      else next.add(pkgId);
      return next;
    });
  }, []);

  const isPackageExpanded = useCallback(
    (pkgId: string) => pkgId === mostRecentId || expandedIds.has(pkgId),
    [mostRecentId, expandedIds]
  );

  return (
    <Tabs.Root defaultValue='properties' className={styles.taskPanelTabs}>
      <Tabs.List size='small'>
        <Tabs.Trigger value='properties'>Properties</Tabs.Trigger>
        <Tabs.Trigger value='deliverables'>Deliverables</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value='properties'>
        <Flex direction='column' gap='4'>
          <Text weight='medium' size='small'>
            {task.type} task
          </Text>

          {/* Convert-specific */}
          {task.type === 'convert' && (
            <>
              <Select
                label='OCR engine model'
            value={task.ocrEngineModel ?? OCR_ENGINE_MODELS[0].value}
                onValueChange={(v) => onOcrModelChange(task.id, v)}
                options={OCR_ENGINE_MODELS.map((e) => ({ value: e.value, label: e.label }))}
              />
              <Flex gap='2' align='center'>
                <Text size='xsmall' color='gray'>OCR required:</Text>
                <Text size='xsmall'>{ocrRequired ? 'Yes' : 'No'}</Text>
              </Flex>
              <Flex gap='3' align='center'>
                <Switch checked={task.humanInTheLoop} disabled />
                <Text size='xsmall' color='gray'>Human-in-the-loop (disabled)</Text>
              </Flex>
            </>
          )}

          {/* Import-specific */}
          {task.type === 'import' && (
            <>
              <Select
                label='Target file format'
                value={task.targetFileFormat ?? 'markdown'}
                onValueChange={(v) => onImportTargetFormatChange(task.id, v as 'markdown' | 'html')}
                options={IMPORT_TARGET_FORMATS.map((f) => ({ value: f.value, label: f.label }))}
              />
              {ocrRequired && (
                <>
                  <Select
                    label='OCR / parsing engine'
                    value={task.ocrEngineModel ?? OCR_ENGINE_MODELS[0].value}
                    onValueChange={(v) => onOcrModelChange(task.id, v)}
                    options={OCR_ENGINE_MODELS.map((e) => ({ value: e.value, label: e.label }))}
                  />
                  <Flex gap='2' align='center'>
                    <Text size='xsmall' color='gray'>OCR required:</Text>
                    <Text size='xsmall'>Yes</Text>
                  </Flex>
                </>
              )}
              <Flex gap='3' align='center'>
                <Switch checked={task.humanInTheLoop} disabled />
                <Text size='xsmall' color='gray'>Human-in-the-loop (disabled)</Text>
              </Flex>
            </>
          )}

          {/* Translation-specific */}
          {task.type === 'translation' && (
            <>
              <Select
                label='Target language'
                value={task.targetLanguage ?? ''}
                onValueChange={(v) => onTranslationParamsChange(task.id, { targetLanguage: v })}
                options={localeOptions}
                placeholder={localeOptionsLoading ? 'Loading...' : 'Select target language'}
                disabled={localeOptionsLoading}
              />
              <MultiSelect
                label='Engine (multiselect)'
                value={task.engines ?? []}
                onValueChange={(v) => onTranslationParamsChange(task.id, { engines: v })}
                options={TRANSLATION_ENGINES.map((e) => ({ value: e.value, label: e.label }))}
                placeholder='Select engines'
              />
              <Flex gap='3' align='center'>
                <Switch
                  checked={task.humanInTheLoop ?? false}
                  onCheckedChange={(c) => onTranslationParamsChange(task.id, { humanInTheLoop: c })}
                />
                <Text size='xsmall' color='gray'>Human-in-the-loop</Text>
              </Flex>
            </>
          )}

          <Button
            variant='contained'
            size='small'
            onClick={handleRun}
            loading={isRunning}
            disabled={isRunning}
          >
            {isComplete ? 'Re-run' : 'Run'}
          </Button>

          {getAvailableNextTaskTypes(task.type, file, task).length > 0 && (
            <Flex gap='2' wrap='wrap'>
              {getAvailableNextTaskTypes(task.type, file, task).map((type) => (
                <Button
                  key={type}
                  variant='soft'
                  size='small'
                  onClick={() => onAddTask(type, task.id)}
                >
                  + {type}
                </Button>
              ))}
            </Flex>
          )}
        </Flex>
      </Tabs.Content>
      <Tabs.Content value='deliverables'>
        <div className={styles.deliverablesTimeline}>
          {packagesChronological.length === 0 ? (
            <Text size='xsmall' color='gray'>
              No deliverables yet. Run the task to generate output.
            </Text>
          ) : (
            packagesChronological.map((pkg) => {
              const expanded = isPackageExpanded(pkg.id);
              return (
                <div key={pkg.id} className={styles.deliverablesItem}>
                  <button
                    type='button'
                    className={styles.deliverablesItemHeader}
                    onClick={() => togglePackage(pkg.id)}
                  >
                    {expanded ? (
                      <IconChevronDown size={14} className={styles.deliverablesChevron} />
                    ) : (
                      <IconChevronRight size={14} className={styles.deliverablesChevron} />
                    )}
                    <Text size='xsmall' color='gray'>
                      {new Date(pkg.runAt).toLocaleString()}
                    </Text>
                  </button>
                  {expanded && (
                    <div className={styles.outputArtifacts}>
                      {pkg.artifacts.map((a) => (
                        <Flex
                          key={a.id}
                          gap='2'
                          align='center'
                          className={styles.outputArtifact}
                          onClick={() => {}}
                        >
                          <IconDownload size={14} />
                          <Text size='xsmall'>
                            {a.name} ({a.type})
                          </Text>
                        </Flex>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </Tabs.Content>
    </Tabs.Root>
  );
}
