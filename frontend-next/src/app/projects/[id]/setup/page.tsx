'use client';

import { useParams, useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  EmptyContent,
  Flex,
  Tabs,
  Text,
  TextField,
  DatePickerIso,
  Select,
  Box,
  Table,
  DataCell,
} from '@/components/ui';
import { useProject, useUpdateProject } from '@/services/queriesFn/cogdebriefProjectsFn';
import { toast } from '@/hooks/use-toast';
import type { ProjectStatus, Project, Document } from '@/types/projects';
import { StatusSelector } from '@/components/ui';
import { getCustomStatusesFn } from '@/services/queriesFn/customStatusesFn';
import { useApiQuery, useApiMutation } from '@/utils/reactQueryUtils';
import {
  updateProjectStatusFn,
  type UpdateProjectStatusParams,
} from '@/services/mutationsFn/projectsMutationsFn';
import type { CustomStatus } from '@/types/AppData';
import { useQueryClient } from '@tanstack/react-query';
import { FileUploadDropzone } from '@/components/Shared';
import { FileDropzone } from '@/components/Shared/FileDropzone';
import { validateScaleJson, transformScaleJson } from '@/lib/validators';
import { useDocuments, useUploadDocument } from '@/services/queriesFn/cogdebriefDocumentsFn';
import { IconDownload, IconRefresh, IconTrash } from '@tabler/icons-react';
import DemographicsBuilder from '@/components/survey/DemographicsBuilder';
import InterviewGuideDesigner from '@/components/survey/InterviewGuideDesigner';
import type { DemographicField } from '@/types/projects';
import { ProjectHeader } from '../_components/ProjectHeader';
import sampleScale from '@/data/sample-scale-medication-adherence.json';
import { useRef } from 'react';

type Tab = 'edit' | 'scale' | 'documents' | 'demographics' | 'guide';
type ProjectSection = 'overview' | 'setup' | 'participants';

const TAB_MAP: Record<string, Tab> = {
  edit: 'edit',
  scale: 'scale',
  documents: 'documents',
  demographics: 'demographics',
  guide: 'guide',
};

function useProjectSection(): ProjectSection {
  const pathname = usePathname();
  const sections: ProjectSection[] = ['overview', 'setup', 'participants'];

  const currentSection = sections.find((section) => pathname.includes(`/${section}`)) || 'overview';

  return currentSection;
}

export default function ProjectSetupPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const projectId = params.id as string;
  const currentSection = useProjectSection();

  const { data: project, isLoading, error } = useProject(projectId);
  const updateProjectMutation = useUpdateProject();

  const [activeTab, setActiveTab] = useState<Tab>('edit');

  // Handle hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1); // Remove #
      if (hash && TAB_MAP[hash]) {
        setActiveTab(TAB_MAP[hash]);
      } else {
        // Default to 'edit' if no hash or invalid hash
        setActiveTab('edit');
      }
    };

    // Check initial hash
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update hash when tab changes
  const handleTabChange = (value: string) => {
    const tab = value as Tab;
    setActiveTab(tab);
    if (tab !== 'edit') {
      window.location.hash = tab;
    } else {
      window.location.hash = '';
    }
  };

  const handleBack = () => {
    router.push('/projects');
  };

  const handleSectionChange = (section: ProjectSection) => {
    if (section === 'overview') {
      router.push(`/projects/${projectId}`);
    } else {
      router.push(`/projects/${projectId}/${section}`);
    }
  };

  if (isLoading) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <Text>Loading project...</Text>
      </Container>
    );
  }

  if (error || !project) {
    return (
      <Container size='expand' className='page__container' pb='6'>
        <EmptyContent
          title='Project not found'
          description='The project you are looking for does not exist or has been deleted.'
          state='error'
        >
          <Link href='/projects'>
            <Button variant='outlined'>Back to Projects</Button>
          </Link>
        </EmptyContent>
      </Container>
    );
  }

  return (
    <Flex
      direction='column'
      style={{ overflowX: 'hidden', width: '100%', maxWidth: '100vw', flex: 1 }}
      className='project-setup__page'
    >
      <Card isPanel size='small' disablePadding className='project-setup__card' style={{ flex: 1 }}>
        <ProjectHeader
          project={project}
          onBack={handleBack}
          currentSection={currentSection}
          onSectionChange={handleSectionChange}
        />
        <Tabs.Root value={activeTab} onValueChange={handleTabChange}>
          <CardHeader
            divider
            fixedHeight
            className='project-setup__tabs-header'
            style={
              {
                paddingBottom: 0,
                paddingTop: 0,
                margin: '0 !important',
                '--card-header-height': 'var(--space-8)',
                // marginBottom: 0,
              } as React.CSSProperties
            }
          >
            <Tabs.List className='project-setup__tabs-list tabs__list_header' style={{margin: '0 auto'}} >
              <Tabs.Trigger value='edit'>Edit</Tabs.Trigger>
              <Tabs.Trigger value='scale'>Scale</Tabs.Trigger>
              <Tabs.Trigger value='documents'>Documents</Tabs.Trigger>
              <Tabs.Trigger value='demographics'>Demographics</Tabs.Trigger>
              <Tabs.Trigger value='guide'>Interview Guide</Tabs.Trigger>
            </Tabs.List>
          </CardHeader>

          <Tabs.Content value='edit' className='project-setup__tab-content'>
            <EditTab project={project} onUpdate={updateProjectMutation} />
          </Tabs.Content>

          <Tabs.Content value='scale' className='project-setup__tab-content'>
            <ScaleTab project={project} onUpdate={updateProjectMutation} />
          </Tabs.Content>

          <Tabs.Content value='documents' className='project-setup__tab-content'>
            <DocumentsTab projectId={projectId} />
          </Tabs.Content>

          <Tabs.Content value='demographics' className='project-setup__tab-content'>
            <DemographicsTab project={project} onUpdate={updateProjectMutation} />
          </Tabs.Content>

          <Tabs.Content value='guide' className='project-setup__tab-content'>
            <GuideTab projectId={projectId} />
          </Tabs.Content>
        </Tabs.Root>
      </Card>
    </Flex>
  );
}

// Edit Tab Component (renamed from OverviewTab)
function EditTab({
  project,
  onUpdate,
}: {
  project: Project;
  onUpdate: ReturnType<typeof useUpdateProject>;
}) {
  const queryClient = useQueryClient();

  // Initial form values - updated when project changes
  const [initialFormData, setInitialFormData] = useState({
    name: project.name,
    sponsor: project.sponsor || '',
    targetDate: project.targetDate || '',
    status: project.status,
  });

  const [formData, setFormData] = useState(initialFormData);
  const [selectedCustomStatus, setSelectedCustomStatus] = useState<string>('');
  const [initialStatus, setInitialStatus] = useState<string>('');

  // Check if form data has changed (moved before useEffect to avoid initialization error)
  const hasFormChanges = useMemo(() => {
    return (
      formData.name !== initialFormData.name ||
      formData.sponsor !== initialFormData.sponsor ||
      formData.targetDate !== initialFormData.targetDate ||
      formData.status !== initialFormData.status
    );
  }, [formData, initialFormData]);

  // Load custom statuses for projects
  const { data: customStatuses = [], isLoading: isLoadingStatuses } = useApiQuery<CustomStatus[]>(
    ['custom-statuses', 'projects'],
    () => getCustomStatusesFn('projects'),
    {
      staleTime: 1000 * 60 * 60,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    },
  );

  // Update status mutation
  const updateStatusMutation = useApiMutation<void, Error, UpdateProjectStatusParams>(
    updateProjectStatusFn,
    {
      onSuccess: () => {
        toast.success('Project status updated successfully');
        setInitialStatus(selectedCustomStatus);
        queryClient.invalidateQueries({ queryKey: ['cogdebrief-projects'] });
        queryClient.invalidateQueries({ queryKey: ['cogdebrief-projects', 'detail', project.id] });
      },
      onError: (error: Error) => {
        console.error('Error updating project status:', error);
        toast.error('Failed to update project status');
      },
    },
  );

  // Update initial and form data when project changes (only if no local changes)
  useEffect(() => {
    if (!hasFormChanges) {
      const newInitialData = {
        name: project.name,
        sponsor: project.sponsor || '',
        targetDate: project.targetDate || '',
        status: project.status,
      };
      setInitialFormData(newInitialData);
      setFormData(newInitialData);
    }
  }, [project.name, project.sponsor, project.targetDate, project.status, hasFormChanges]);

  // Initialize selected status from project
  useEffect(() => {
    if (customStatuses.length === 0 || isLoadingStatuses) return;

    // Map project.status to custom status if available
    const statusMapping: Record<ProjectStatus, string> = {
      draft: 'draft',
      active: 'active',
      completed: 'completed',
      archived: 'archived',
    };

    const statusName = statusMapping[project.status] || project.status;
    const matchingStatus = customStatuses.find(
      (s) =>
        s.agent_label?.toLowerCase() === statusName.toLowerCase() ||
        s.name?.toLowerCase() === statusName.toLowerCase() ||
        s.value?.toLowerCase() === statusName.toLowerCase(),
    );

    if (matchingStatus) {
      const statusLabel =
        matchingStatus.agent_label || matchingStatus.name || matchingStatus.value || '';
      setSelectedCustomStatus(statusLabel);
      setInitialStatus(statusLabel);
    } else if (customStatuses.length > 0) {
      // Fallback to default or first status
      const defaultStatus = customStatuses.find((s) => s.default === true);
      if (defaultStatus) {
        const statusLabel =
          defaultStatus.agent_label || defaultStatus.name || defaultStatus.value || '';
        setSelectedCustomStatus(statusLabel);
        setInitialStatus(statusLabel);
      } else {
        const firstStatus = customStatuses[0];
        if (firstStatus) {
          const statusLabel =
            firstStatus.agent_label || firstStatus.name || firstStatus.value || '';
          setSelectedCustomStatus(statusLabel);
          setInitialStatus(statusLabel);
        }
      }
    }
  }, [project.status, customStatuses, isLoadingStatuses]);

  const isStatusChanged = useMemo(() => {
    if (!selectedCustomStatus || !initialStatus) return false;
    return initialStatus !== selectedCustomStatus;
  }, [initialStatus, selectedCustomStatus]);

  // Check if status has changed (for custom statuses)
  const hasStatusChanges = useMemo(() => {
    if (customStatuses.length === 0) return false;
    return isStatusChanged;
  }, [customStatuses.length, isStatusChanged]);

  // Overall changes check
  const hasChanges = hasFormChanges || hasStatusChanges;

  const handleReset = () => {
    setFormData(initialFormData);
    if (initialStatus) {
      setSelectedCustomStatus(initialStatus);
    }
  };

  const handleUpdateStatus = () => {
    if (!selectedCustomStatus || !project.id) return;

    const status = customStatuses.find(
      (s) =>
        s.agent_label === selectedCustomStatus ||
        s.name === selectedCustomStatus ||
        s.value === selectedCustomStatus,
    );
    if (!status) return;

    updateStatusMutation.mutate({
      projectId: project.id,
      customStatusId: status.id,
    });
  };

  const handleSave = async () => {
    try {
      await onUpdate.mutateAsync({
        projectId: project.id,
        data: {
          name: formData.name,
          sponsor: formData.sponsor || undefined,
          targetDate: formData.targetDate || undefined,
          status: formData.status,
        },
      });
      toast.success('Project updated successfully');
      // Update initial values after successful save
      const savedData = {
        name: formData.name,
        sponsor: formData.sponsor || '',
        targetDate: formData.targetDate || '',
        status: formData.status,
      };
      setInitialFormData(savedData);
      queryClient.invalidateQueries({ queryKey: ['cogdebrief-projects'] });
      queryClient.invalidateQueries({ queryKey: ['cogdebrief-projects', 'detail', project.id] });
    } catch (error) {
      toast.error('Failed to update project');
    }
  };

  return (
    <Container size='medium' my='4'>
      <Card variant='surface' color='secondary'>
        <CardHeader cardTitle='Project Details' />
        <CardContent>
          <Flex direction='column' gap='4'>
            <TextField
              label='Project Name'
              required
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            />

            <TextField
              label='Target Language'
              value={`${project.targetLanguageLabel} (${project.targetLanguage})`}
              disabled
              helpText='Cannot change'
            />

            <TextField
              label='Sponsor'
              value={formData.sponsor}
              onChange={(e) => setFormData((prev) => ({ ...prev, sponsor: e.target.value }))}
            />

            <DatePickerIso
              label='Target Completion Date'
              value={formData.targetDate || undefined}
              onChange={(value) => setFormData((prev) => ({ ...prev, targetDate: value || '' }))}
            />

            {customStatuses.length > 0 ? (
              <StatusSelector
                customStatuses={customStatuses}
                selectedStatus={selectedCustomStatus}
                onStatusChange={setSelectedCustomStatus}
                disabled={updateStatusMutation.isPending}
                placeholder='Select status'
                showSaveButton={isStatusChanged}
                isStatusChanged={isStatusChanged}
                isUpdating={updateStatusMutation.isPending}
                onSave={handleUpdateStatus}
                entityType='project'
                mode='dropdown'
                label='Status'
              />
            ) : (
              <Select
                label='Status'
                value={formData.status}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, status: value as ProjectStatus }))
                }
                options={[
                  { value: 'draft', label: 'Draft' },
                  { value: 'active', label: 'Active' },
                  { value: 'completed', label: 'Completed' },
                  { value: 'archived', label: 'Archived' },
                ]}
              />
            )}

            <Box pt='2'>
              <Flex gap='2' justify='start'>
                <Button onClick={handleSave} disabled={onUpdate.isPending || !hasChanges}>
                  Save Changes
                </Button>
                {hasChanges && (
                  <Button variant='outlined' onClick={handleReset} disabled={onUpdate.isPending}>
                    Reset
                  </Button>
                )}
              </Flex>
            </Box>
          </Flex>
        </CardContent>
      </Card>
    </Container>
  );
}

// Scale Tab Component
function ScaleTab({
  project,
  onUpdate,
}: {
  project: Project;
  onUpdate: ReturnType<typeof useUpdateProject>;
}) {
  const [scaleFile, setScaleFile] = useState<File | null>(null);
  const [scaleError, setScaleError] = useState<string | null>(null);
  const scaleFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleScaleUpload = async (files: File[]) => {
    const file = files?.[0];
    if (!file) return;

    setScaleFile(file);
    setScaleError(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        const validation = validateScaleJson(json);

        if (!validation.valid) {
          setScaleError(validation.errors.join('\n'));
          toast.error(`Invalid scale JSON: ${validation.errors.join(', ')}`);
          return;
        }

        const scale = transformScaleJson(json);
        await onUpdate.mutateAsync({
          projectId: project.id,
          data: { scale },
        });
        toast.success('Scale uploaded successfully');
        setScaleError(null);
        // Keep scaleFile to show preview, it will be cleared when project.scale is updated
      } catch (error) {
        setScaleError('Invalid JSON file');
        toast.error('Failed to parse JSON file');
      }
    };
    reader.readAsText(file);
  };

  const handleRemoveScale = async () => {
    if (!confirm('Remove scale?')) return;

    try {
      await onUpdate.mutateAsync({
        projectId: project.id,
        data: { scale: null },
      });
      setScaleFile(null);
      setScaleError(null);
      if (scaleFileInputRef.current) scaleFileInputRef.current.value = '';
      toast.success('Scale removed');
    } catch (error) {
      toast.error('Failed to remove scale');
    }
  };

  const handleDownloadSample = () => {
    const jsonString = JSON.stringify(sampleScale, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample-medication-adherence-scale.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Sample file downloaded');
  };

  return (
    <Card isPanel>
      <CardHeader
        cardTitle='Scale'
        description='Upload ePRO Scale Definition (JSON)'
        endSlot={
          <Button
            variant='outlined'
            size='small'
            onClick={handleDownloadSample}
            startIcon={<IconDownload size={16} />}
          >
            Download sample
          </Button>
        }
      />
      <CardContent>
        <>
          <Flex direction='column' gap='4'>
            <input
              ref={scaleFileInputRef}
              type='file'
              accept='.json,application/json'
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                handleScaleUpload([file]);
              }}
            />

            {!scaleFile && !project.scale && (
              <FileUploadDropzone
                size='medium'
                acceptedTypes={['.json']}
                headingText='Drop file here or click to browse'
                descriptionText='Accepted: json (max 5 MB)'
                onFilesUpload={handleScaleUpload}
              />
            )}

            {(scaleFile || project.scale) && (
              <Card
                className='project-setup__scale-preview-card'
                variant='contained'
                color='secondary'
                disablePadding
              >
                <CardHeader
                  cardTitle='Selected scale file'
                  description={
                    scaleFile ? (
                      <Flex gap='2' py='1' align='center'>
                        <DataCell noWrapper type='fileName' value={scaleFile.name} compact />
                        {' • '}
                        <DataCell noWrapper size='2xsmall' type='fileSize' value={scaleFile.size} />
                      </Flex>
                    ) : (
                      'Scale loaded'
                    )
                  }
                  endSlot={
                    <Flex gap='2'>
                      <Button
                        variant='soft'
                        size='small'
                        startIcon={<IconRefresh size={16} />}
                        onClick={() => scaleFileInputRef.current?.click()}
                      >
                        Replace
                      </Button>
                      <Button
                        variant='soft'
                        color='error'
                        size='small'
                        startIcon={<IconTrash size={16} />}
                        onClick={handleRemoveScale}
                      >
                        Remove
                      </Button>
                    </Flex>
                  }
                />
                <Card variant='contained'>
                  <CardContent>
                    {scaleError ? (
                      <EmptyContent
                        state='error'
                        title='Scale file validation failed'
                        description={
                          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 'var(--font-size-1)' }}>
                            {scaleError}
                          </pre>
                        }
                        withIconBox
                      />
                    ) : project.scale ? (
                      <Flex direction='column' gap='4'>
                        <Flex direction='column' gap='1'>
                          <Text weight='medium' size='large'>
                            {project.scale.scaleName}
                          </Text>
                          <Text size='2' color='gray'>
                            Language: {project.scale.language} • Version:{' '}
                            {project.scale.version || 'N/A'} • {project.scale.items.length} question
                            {project.scale.items.length !== 1 ? 's' : ''}
                          </Text>
                        </Flex>

                        {project.scale.items.length > 0 ? (
                          <>
                            <Card className='project-setup__scale-table'>
                              <Table.Root
                                columns='120px 1fr 150px'
                                size='medium'
                                variant='ghost'
                                noScrollArea
                              >
                                <Table.Header>
                                  <Table.Row>
                                    <Table.HeaderCell>ID</Table.HeaderCell>
                                    <Table.HeaderCell>Item Text</Table.HeaderCell>
                                    <Table.HeaderCell>Concept</Table.HeaderCell>
                                  </Table.Row>
                                </Table.Header>
                                <Table.Body>
                                  {project.scale.items.slice(0, 10).map((item) => (
                                    <Table.Row key={item.itemId}>
                                      <Table.Cell>
                                        <Text size='2' weight='medium'>
                                          {item.itemId}
                                        </Text>
                                      </Table.Cell>
                                      <Table.Cell>
                                        <Text size='2'>{item.itemText}</Text>
                                      </Table.Cell>
                                      <Table.Cell>
                                        <Text size='2' color='gray'>
                                          {item.concept || '-'}
                                        </Text>
                                      </Table.Cell>
                                    </Table.Row>
                                  ))}
                                </Table.Body>
                              </Table.Root>
                              {project.scale.items.length > 10 && (
                                <Box
                                  p='3'
                                  style={{ backgroundColor: 'var(--gray-2)', textAlign: 'center' }}
                                >
                                  <Text size='2' color='gray'>
                                    Showing 10 of {project.scale.items.length} items
                                  </Text>
                                </Box>
                              )}
                            </Card>
                          </>
                        ) : (
                          <EmptyContent
                            title='No questions found'
                            description='The uploaded scale has no items.'
                            variant='ghost'
                            size='small'
                          />
                        )}
                      </Flex>
                    ) : (
                      <EmptyContent
                        state='warning'
                        title='No preview available'
                        description='Upload a valid JSON to see the preview.'
                        variant='ghost'
                        size='small'
                      />
                    )}
                  </CardContent>
                </Card>
              </Card>
            )}
          </Flex>
        </>
      </CardContent>
    </Card>
  );
}

// Documents Tab Component
function DocumentsTab({ projectId }: { projectId: string }) {
  const { data: documents = [], isLoading } = useDocuments(projectId);
  const uploadDocumentMutation = useUploadDocument();

  const conceptDocuments = documents.filter((doc) => doc.type === 'concept');
  const supportingDocuments = documents.filter((doc) => doc.type === 'support');

  const handleConceptDocumentUpload = async (file: File) => {
    try {
      await uploadDocumentMutation.mutateAsync({
        projectId,
        file,
        docType: 'concept',
      });
      toast.success('Concept document uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload concept document');
    }
  };

  const handleSupportingDocumentsUpload = async (file: File) => {
    try {
      await uploadDocumentMutation.mutateAsync({
        projectId,
        file,
        docType: 'support',
      });
      toast.success('Supporting document uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload supporting document');
    }
  };

  const handleDownloadDocument = (doc: Document) => {
    if (doc.dataBase64) {
      const byteCharacters = atob(doc.dataBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: doc.mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  if (isLoading) {
    return (
      <CardContent>
        <Text>Loading documents...</Text>
      </CardContent>
    );
  }

  return (
    <CardContent>
      <Flex direction='column' gap='6'>
        <Flex direction='column' gap='4'>
          <Flex direction='column' gap='2'>
            <Text size='4' weight='bold'>
              Concept Elaboration Document
            </Text>
            {conceptDocuments.length === 0 ? (
              <Text size='2' color='gray'>
                No document uploaded
              </Text>
            ) : (
              <Flex direction='column' gap='2'>
                {conceptDocuments.map((doc) => (
                  <Card key={doc.id} variant='contained' color='secondary' size='small'>
                    <CardContent>
                      <Flex justify='between' align='center' gap='3'>
                        <Flex align='center' gap='2' style={{ flex: 1, minWidth: 0 }}>
                          <DataCell
                            type='fileName'
                            value={doc.name}
                            mimeType={doc.mimeType}
                            size='small'
                          />
                          <Text size='2' color='gray'>
                            • {new Date(doc.uploadedAt).toLocaleDateString()}
                          </Text>
                        </Flex>
                        <Flex gap='2'>
                          <Button
                            variant='soft'
                            size='small'
                            startIcon={<IconDownload size={16} />}
                            onClick={() => handleDownloadDocument(doc)}
                          >
                            Download
                          </Button>
                        </Flex>
                      </Flex>
                    </CardContent>
                  </Card>
                ))}
              </Flex>
            )}
          </Flex>
          <FileDropzone
            accept='.docx,.pdf'
            maxSize={10 * 1024 * 1024}
            onFile={handleConceptDocumentUpload}
            onError={(msg) => toast.error(msg)}
          />
        </Flex>

        <Flex direction='column' gap='4'>
          <Flex direction='column' gap='2'>
            <Text size='4' weight='bold'>
              Supporting Documents
            </Text>
            {supportingDocuments.length === 0 ? (
              <Text size='2' color='gray'>
                No documents uploaded
              </Text>
            ) : (
              <Flex direction='column' gap='2'>
                {supportingDocuments.map((doc) => (
                  <Card key={doc.id} variant='contained' color='secondary' size='small'>
                    <CardContent>
                      <Flex justify='between' align='center' gap='3'>
                        <Flex align='center' gap='2' style={{ flex: 1, minWidth: 0 }}>
                          <DataCell
                            type='fileName'
                            value={doc.name}
                            mimeType={doc.mimeType}
                            size='small'
                          />
                          <Text size='2' color='gray'>
                            • {new Date(doc.uploadedAt).toLocaleDateString()}
                          </Text>
                        </Flex>
                        <Flex gap='2'>
                          <Button
                            variant='soft'
                            size='small'
                            startIcon={<IconDownload size={16} />}
                            onClick={() => handleDownloadDocument(doc)}
                          >
                            Download
                          </Button>
                        </Flex>
                      </Flex>
                    </CardContent>
                  </Card>
                ))}
              </Flex>
            )}
          </Flex>
          <FileDropzone
            accept='.pdf,.docx'
            maxSize={10 * 1024 * 1024}
            onFile={handleSupportingDocumentsUpload}
            onError={(msg) => toast.error(msg)}
          />
        </Flex>
      </Flex>
    </CardContent>
  );
}

// Demographics Tab Component
function DemographicsTab({
  project,
  onUpdate,
}: {
  project: Project;
  onUpdate: ReturnType<typeof useUpdateProject>;
}) {
  const handleDemographicsChange = async (fields: DemographicField[]) => {
    try {
      await onUpdate.mutateAsync({
        projectId: project.id,
        data: {
          customDemographicFields: fields,
          demographicTemplate: 'custom',
        },
      });
      toast.success('Demographics updated', { duration: 2000 });
    } catch (error) {
      toast.error('Failed to update demographics');
    }
  };

  return (
    <Card isPanel>
      <CardHeader
        cardTitle='Participant Demographics Configuration'
        description=' Use the form builder below to create and edit demographic fields for participants. Changes
            are saved automatically.'
      />
      <CardContent>
        <Flex direction='column' gap='4'>
          <DemographicsBuilder
            value={project.customDemographicFields || []}
            onChange={handleDemographicsChange}
            height='600px'
          />

          {project.customDemographicFields && project.customDemographicFields.length > 0 && (
            <Box
              p='3'
              style={{
                backgroundColor: 'var(--green-2)',
                border: '1px solid var(--green-6)',
                borderRadius: '8px',
              }}
            >
              <Text size='2' style={{ color: 'var(--green-11)' }}>
                <strong>{project.customDemographicFields.length}</strong> demographic field(s)
                configured
              </Text>
            </Box>
          )}
        </Flex>
      </CardContent>
    </Card>
  );
}

// Guide Tab Component
function GuideTab({ projectId }: { projectId: string }) {
  return (
    <>
      <InterviewGuideDesigner projectId={projectId} height='600px' />
    </>
  );
}
