'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Card,
  Container,
  Flex,
  PageHeader,
  Section,
  ScrollArea,
  Text,
} from '@/components/ui';
import { IconUpload } from '@tabler/icons-react';
import { ROUTES } from '@/constants/routes';
import { useAppData } from '@/context/AppDataContext';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { getEnhancedLocaleOptions } from '@/utils/localeUtils';
import { WordCountService } from '@/services/wordCountService';
import { ACCEPTED_TYPES, needsOcr } from './constants';
import type { TranslateNowFile, TranslateNowTask } from './types';
import { FlowBuilder } from './_components/FlowBuilder';
import { NodePropertiesPanel } from './_components/NodePropertiesPanel';
import styles from './translate-now.module.scss';

function getFileType(ext: string): string {
  const e = ext.toLowerCase();
  if (['docx', 'xlsx', 'pptx'].includes(e)) return 'Document';
  if (['html', 'json', 'xml', 'txt', 'md'].includes(e)) return 'Text';
  if (e === 'pdf') return 'PDF';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'tiff', 'bmp', 'ico', 'svg'].includes(e))
    return 'Image';
  return ext.toUpperCase();
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createTask(
  type: 'convert' | 'import' | 'translation',
  parentTaskId: string | null
): TranslateNowTask {
  return {
    id: generateId(),
    type,
    parentTaskId,
    status: 'pending',
    lastOutputTimestamp: null,
    outputPackages: [],
    humanInTheLoop: false,
    ocrEngineModel: type === 'convert' ? 'azure-doc-intelligence' : undefined,
    targetFileFormat: type === 'import' ? 'markdown' : undefined,
  };
}

export default function TranslateNowPage() {
  useRouteGuard(ROUTES.TRANSLATE_NOW);

  const { nLocales, nLocalesLoading, loadNLocales } = useAppData();
  const [files, setFiles] = useState<TranslateNowFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<'file' | TranslateNowTask | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (nLocales.length === 0 && !nLocalesLoading) {
      loadNLocales();
    }
  }, [nLocales.length, nLocalesLoading, loadNLocales]);

  const handleFilesUpload = useCallback(async (uploadedFiles: File[]) => {
    const newFiles: TranslateNowFile[] = uploadedFiles.map((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
      return {
        id: generateId(),
        name: file.name,
        file,
        tasks: [],
        wordCount: null,
        fileType: getFileType(ext),
        ocrRequired: needsOcr(ext),
        language: 'en',
      };
    });
    setFiles((prev) => [...prev, ...newFiles]);

    try {
      const result = await WordCountService.countWordsInFiles(uploadedFiles);
      if (result.results) {
        setFiles((prev) =>
          prev.map((f) => {
            const r = result.results.find((r) => r.filename === f.name);
            return r?.success && r.word_count != null
              ? { ...f, wordCount: Number(r.word_count) }
              : f;
          })
        );
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSelectFile = useCallback(() => setSelectedNode('file'), []);
  const handleSelectTask = useCallback((task: TranslateNowTask) => setSelectedNode(task), []);

  const handleLanguageChange = useCallback((language: string) => {
    if (!selectedFileId) return;
    setFiles((prev) =>
      prev.map((f) => (f.id === selectedFileId ? { ...f, language } : f))
    );
  }, [selectedFileId]);

  const handleAddTask = useCallback(
    (type: 'convert' | 'import' | 'translation', parentTaskId: string | null) => {
      if (!selectedFileId) return;
      const file = files.find((f) => f.id === selectedFileId);
      const task = createTask(type, parentTaskId);
      const taskWithOcr =
        (type === 'import' && file?.ocrRequired) || type === 'convert'
          ? { ...task, ocrEngineModel: task.ocrEngineModel ?? 'azure-doc-intelligence' }
          : task;
      setFiles((prev) =>
        prev.map((f) =>
          f.id === selectedFileId ? { ...f, tasks: [...f.tasks, taskWithOcr] } : f
        )
      );
      setSelectedNode(taskWithOcr);
    },
    [selectedFileId, files]
  );

  const simulateRun = useCallback(
    (fileId: string, taskId: string, taskType: TranslateNowTask['type']) => {
      const runAt = new Date().toISOString();
      const artifacts =
        taskType === 'translation'
          ? [{ id: generateId(), name: 'translated-document', type: 'document' as const }]
          : [
              { id: generateId(), name: 'parsed-document', type: 'document' as const },
              { id: generateId(), name: 'layout', type: 'layout' as const },
              { id: generateId(), name: 'content', type: 'content' as const },
            ];
      const pkg = { id: generateId(), runAt, artifacts };
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId
            ? {
                ...f,
                tasks: f.tasks.map((t) =>
                  t.id === taskId
                    ? {
                        ...t,
                        status: 'complete' as const,
                        isRunning: false,
                        lastOutputTimestamp: runAt,
                        outputPackages: [...(t.outputPackages ?? []), pkg],
                      }
                    : t
                ),
              }
            : f
        )
      );
    },
    []
  );

  const handleRunTask = useCallback(
    async (taskId: string) => {
      if (!selectedFileId) return;
      let taskType: TranslateNowTask['type'] = 'import';
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id !== selectedFileId) return f;
          const t = f.tasks.find((t) => t.id === taskId);
          if (t) taskType = t.type;
          return {
            ...f,
            tasks: f.tasks.map((t) =>
              t.id === taskId ? { ...t, isRunning: true } : t
            ),
          };
        })
      );
      await new Promise((r) => setTimeout(r, 1500));
      simulateRun(selectedFileId, taskId, taskType);
    },
    [selectedFileId, simulateRun]
  );

  const handleImportTargetFormatChange = useCallback(
    (taskId: string, format: 'markdown' | 'html') => {
      setFiles((prev) =>
        prev.map((f) => ({
          ...f,
          tasks: f.tasks.map((t) =>
            t.id === taskId ? { ...t, targetFileFormat: format } : t
          ),
        }))
      );
    },
    []
  );

  const handleOcrModelChange = useCallback((taskId: string, model: string) => {
    setFiles((prev) =>
      prev.map((f) => ({
        ...f,
        tasks: f.tasks.map((t) =>
          t.id === taskId ? { ...t, ocrEngineModel: model } : t
        ),
      }))
    );
  }, []);

  const handleTranslationParamsChange = useCallback(
    (
      taskId: string,
      params: { targetLanguage?: string; engines?: string[]; humanInTheLoop?: boolean }
    ) => {
      setFiles((prev) =>
        prev.map((f) => ({
          ...f,
          tasks: f.tasks.map((t) => (t.id === taskId ? { ...t, ...params } : t)),
        }))
      );
    },
    []
  );

  const selectedFile = useMemo(
    () => (selectedFileId ? files.find((f) => f.id === selectedFileId) : null),
    [files, selectedFileId]
  );

  const enhancedLocales = getEnhancedLocaleOptions(nLocales);

  return (
    <Section size='small' className='page__section'>
      <Container size='expand' className='page__container'>
        <PageHeader title='Translate Now' divider />

        <Flex direction='column' gap='4' style={{ minHeight: 400 }}>
          <Flex gap='2' align='center'>
            <input
              ref={fileInputRef}
              type='file'
              multiple
              accept={Array.from(ACCEPTED_TYPES).join(',')}
              style={{ display: 'none' }}
              onChange={(e) => {
                const selected = e.target.files;
                if (selected && selected.length > 0) {
                  handleFilesUpload(Array.from(selected));
                  e.target.value = '';
                }
              }}
            />
            <Button
              variant='contained'
              size='small'
              startIcon={<IconUpload size={16} />}
              onClick={() => fileInputRef.current?.click()}
            >
              Upload files
            </Button>
            <Text size='xsmall' color='gray'>
              DOCX, XLSX, PPTX; HTML, JSON, XML, TXT, MD; PDF, JPEG+
            </Text>
          </Flex>

          {files.length > 0 && (
            <Flex gap='4' style={{ flex: 1, minHeight: 0 }}>
              <Card isPanel size='small' className={styles.flowBuilderCard} style={{ flex: 1 }}>
                <Text weight='medium' size='small' color='gray' mb='2'>
                  Flow
                </Text>
                <Flex gap='2' mb='2'>
                  {files.map((f) => (
                    <Button
                      key={f.id}
                      variant={selectedFileId === f.id ? 'contained' : 'soft'}
                      size='small'
                      onClick={() => {
                        setSelectedFileId(f.id);
                        setSelectedNode('file');
                      }}
                    >
                      {f.name}
                    </Button>
                  ))}
                </Flex>
                {selectedFile && (
                  <FlowBuilder
                    file={selectedFile}
                    selectedNode={selectedNode}
                    onSelectFile={handleSelectFile}
                    onSelectTask={handleSelectTask}
                    onAddTask={handleAddTask}
                  />
                )}
              </Card>

              <Card
                isPanel
                size='small'
                className={styles.detailCard}
                style={{ flex: '0 0 340px', minWidth: 0 }}
              >
                <Text weight='medium' size='small' color='gray' mb='2'>
                  Properties
                </Text>
                {selectedFile && selectedNode ? (
                  <ScrollArea style={{ maxHeight: 420 }}>
                    <NodePropertiesPanel
                      file={selectedFile}
                      node={
                        selectedNode === 'file'
                          ? 'file'
                          : selectedFile.tasks.find((t) => t.id === selectedNode.id) ?? selectedNode
                      }
                      onRunTask={handleRunTask}
                      onAddTask={handleAddTask}
                      onOcrModelChange={handleOcrModelChange}
                      onImportTargetFormatChange={handleImportTargetFormatChange}
                      onTranslationParamsChange={handleTranslationParamsChange}
                      onLanguageChange={handleLanguageChange}
                      localeOptions={enhancedLocales}
                      localeOptionsLoading={nLocalesLoading}
                    />
                  </ScrollArea>
                ) : (
                  <Flex
                    align='center'
                    justify='center'
                    style={{ height: 200, color: 'var(--gray-9)' }}
                  >
                    <Text size='small'>Select file or task</Text>
                  </Flex>
                )}
              </Card>
            </Flex>
          )}

          {files.length === 0 && (
            <Card isPanel size='small' className={styles.emptyCard}>
              <Text size='small' color='gray'>
                Upload files above. Each file gets its own flow builder.
              </Text>
            </Card>
          )}
        </Flex>
      </Container>
    </Section>
  );
}
