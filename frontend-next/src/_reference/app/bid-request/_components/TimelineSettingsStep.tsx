'use client';

import dayjs from 'dayjs';
import { IconFlag, IconPlus } from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { v4 as uuidV4 } from 'uuid';
import { MilestoneMatrixPopup } from '@/app/bid-request/_components/MilestoneMatrixPopup';
import { StepsChangeButtons } from '@/app/bid-request/_components/StepsChangeButtons';
import { MilestoneGroupColumn } from '@/app/projects/[id]/components/ProjectMilestones/MilestoneGroupColumn';
import type { ExtendedMilestone } from '@/app/projects/[id]/components/ProjectMilestones/types';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Divider,
  EmptyContent,
  Flex,
  ScrollArea,
  TextField,
  VisuallyHidden,
} from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectBidFiles,
  selectBidPlaceholders,
  selectBidTargetLanguages,
  selectBidTimelineSettings,
} from '@/store/selectors/bidSelectors';
import { setTimelineSettings } from '@/store/slices/bidSlice';
import type { ITimelineSettingsDetails, TMilestone } from '@/types/bidTypes';

type FormValues = ITimelineSettingsDetails;

const customScrollbarCSS = `
  html, body {
    overflow-x: hidden !important;
    max-width: 100vw !important;
  }
  
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-track {
    background: var(--gray-3);
    border-radius: 3px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: var(--gray-8);
    border-radius: 3px;
  }
  
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: var(--gray-9);
  }
`;

export const TimelineSettingsStep = () => {
  const dispatch = useAppDispatch();
  const timelineSettings = useAppSelector(selectBidTimelineSettings);
  const targetLanguages = useAppSelector(selectBidTargetLanguages);
  const files = useAppSelector(selectBidFiles);
  const placeholders = useAppSelector(selectBidPlaceholders);
  const [fileOrder, setFileOrder] = useState<string[]>([]);
  const [languageOrder, setLanguageOrder] = useState<string[]>([]);
  const [milestoneGroups, setMilestoneGroups] = useState<
    Array<{ id: string; name: string; milestoneIds: string[] }>
  >(timelineSettings.milestone_groups || []);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupName, setEditingGroupName] = useState<string>('');
  const [draggedMilestoneId, setDraggedMilestoneId] = useState<string | null>(null);
  const [draggedFromGroupId, setDraggedFromGroupId] = useState<string | null>(null);
  const [draggedStartY, setDraggedStartY] = useState<number | null>(null);
  const [showMatrixPopup, setShowMatrixPopup] = useState(false);
  const lastSavedData = useRef<string>('');

  // Sync milestoneGroups when timelineSettings.milestone_groups changes (e.g., from backend)
  useEffect(() => {
    if (timelineSettings.milestone_groups && timelineSettings.milestone_groups.length > 0) {
      console.log('🔄 Syncing milestoneGroups from store:', timelineSettings.milestone_groups);
      setMilestoneGroups(timelineSettings.milestone_groups);
    }
  }, [timelineSettings.milestone_groups]);
  const {
    control,
    handleSubmit,
    formState: { isValid },
    reset,
    getValues,
    watch,
    setValue,
  } = useForm<FormValues>({
    defaultValues: {
      bid_due_date: timelineSettings.bid_due_date ?? '',
      project_due_date: timelineSettings.project_due_date ?? '',
      rush_job: timelineSettings.rush_job ?? false,
      // target_files: timelineSettings.target_files ?? false,
      // bilingual_files: timelineSettings.bilingual_files ?? false,
      // reconciliation_report: timelineSettings.reconciliation_report ?? false,
      // back_translation_report: timelineSettings.back_translation_report ?? false,
      // ispor_artifacts: timelineSettings.ispor_artifacts ?? false,
      // certificates: timelineSettings.certificates ?? true,
      milestones: (timelineSettings.milestones || []).map((m: TMilestone) => ({
        ...m,
        milestone_id: m.milestone_id || m.id || uuidV4(),
      })),
      milestone_groups: timelineSettings.milestone_groups ?? [],
    },
  });

  console.log(
    '🔍 Form initialized with milestones:',
    (timelineSettings.milestones || []).map((m) => ({ name: m.name, due_date: m.due_date })),
  );

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'milestones',
  });

  // Log for debugging
  useEffect(() => {
    console.log('🔍 Component state:', {
      milestoneGroups,
      fields: fields.map((f: TMilestone & { id: string }) => ({
        name: f.name,
        due_date: f.due_date,
        milestone_id: f.milestone_id,
        id: f.id,
      })),
      timelineSettingsMilestoneGroups: timelineSettings.milestone_groups,
      timelineSettingsMilestones: timelineSettings.milestones?.map((m: TMilestone) => ({
        name: m.name,
        due_date: m.due_date,
      })),
    });
  }, [fields, milestoneGroups, timelineSettings.milestone_groups, timelineSettings.milestones]);

  // Auto-save form data to store when it changes (only if different from store)
  const formData = watch();
  const timelineMilestones: ExtendedMilestone[] = (formData.milestones || []).map((milestone) => ({
    ...milestone,
    milestone_id: milestone.milestone_id || milestone.id,
  }));

  const formattedFiles = [...files, ...placeholders].map((file) => {
    const isPlaceholder = 'is_placeholder' in file && file.is_placeholder;
    const fileName = file.name;
    const extension =
      isPlaceholder && 'extension' in file && file.extension
        ? file.extension
        : fileName.includes('.')
          ? fileName.split('.').pop() || ''
          : '';

    return {
      id: file.id,
      name: fileName,
      file_name: fileName,
      file_size: 'file_size' in file ? Number(file.file_size) || 0 : 0,
      file_type: 'file_type' in file ? file.file_type : file.content_type || '',
      word_count: 'word_count' in file ? Number(file.word_count) || 0 : 0,
      source_language: file.source_language,
      target_languages: [],
      methodology:
        'translation_methodology' in file
          ? file.translation_methodology?.name || file.translation_methodology?.code || ''
          : '',
      is_placeholder: isPlaceholder,
      extension,
    };
  });

  useEffect(() => {
    const combinedData = JSON.stringify({ formData, milestoneGroups });

    // Only save if form data differs from last saved value
    if (combinedData !== lastSavedData.current) {
      console.log('💾 Auto-saving form data to store');
      console.log('📦 Saving milestones:', formData.milestones);
      console.log('📦 Saving milestone groups:', milestoneGroups);
      lastSavedData.current = combinedData;
      dispatch(
        setTimelineSettings({
          ...formData,
          milestone_groups: milestoneGroups,
        }),
      );
    }
  }, [dispatch, formData, milestoneGroups]);

  // Re-sync form when store updates from external sources (e.g., AI chat)
  useEffect(() => {
    const currentValues = getValues();

    // Check if store has different data than form (AI or external update)
    const settingsChanged = JSON.stringify(timelineSettings) !== JSON.stringify(currentValues);

    if (settingsChanged) {
      console.log('🔄 Timeline settings store changed externally, re-syncing form...');

      // Ensure milestones have milestone_id for grouping
      const milestonesWithIds = (timelineSettings.milestones || []).map((m) => ({
        ...m,
        milestone_id: m.milestone_id || m.id || uuidV4(),
      }));

      reset({
        bid_due_date: timelineSettings.bid_due_date ?? '',
        project_due_date: timelineSettings.project_due_date ?? '',
        rush_job: timelineSettings.rush_job ?? false,
        milestones: milestonesWithIds,
        milestone_groups: timelineSettings.milestone_groups ?? [],
      });
    }
  }, [timelineSettings, reset, getValues]);

  // Initialize file order when files/placeholders change
  useEffect(() => {
    const allFiles = [...files, ...placeholders];
    const allFileIds = allFiles.map((f) => f.id);
    if (fileOrder.length === 0 || !fileOrder.every((id) => allFileIds.includes(id))) {
      setFileOrder(allFileIds);
    }
    if (
      languageOrder.length === 0 ||
      !languageOrder.every((lang) => targetLanguages.includes(lang))
    ) {
      setLanguageOrder(targetLanguages);
    }
  }, [files, placeholders, targetLanguages, fileOrder, languageOrder]);

  // Get ordered files and languages
  const getOrderedFiles = () => {
    const allFiles = [...files, ...placeholders];
    if (fileOrder.length === 0) {
      return allFiles;
    }
    return fileOrder.map((id) => allFiles.find((f) => f.id === id)).filter((f) => f !== undefined);
  };

  const getOrderedLanguages = () => {
    if (languageOrder.length === 0) {
      return targetLanguages;
    }
    return languageOrder.filter((lang) => targetLanguages.includes(lang));
  };

  const orderedFiles = getOrderedFiles();
  const orderedLanguages = getOrderedLanguages();

  const addMilestonesByLanguage = () => {
    if (targetLanguages.length > 0) {
      const newMilestoneIds: string[] = [];
      targetLanguages.forEach((language, index) => {
        const milestoneNumber = fields.length + index + 1;
        const newId = uuidV4();
        newMilestoneIds.push(newId);
        append({
          milestone_id: newId,
          name: `Milestone #${milestoneNumber}`,
          due_date: '',
          languages: [language],
        });
      });

      // Add to selected group if one is selected
      if (selectedGroupId && newMilestoneIds.length > 0) {
        setMilestoneGroups((prev) =>
          prev.map((g) =>
            g.id === selectedGroupId
              ? { ...g, milestoneIds: [...g.milestoneIds, ...newMilestoneIds] }
              : g,
          ),
        );
      }
    }
  };

  const addMilestonesByFiles = () => {
    if (orderedFiles.length > 0) {
      const newMilestoneIds: string[] = [];
      orderedFiles.forEach((file, index) => {
        const milestoneNumber = fields.length + index + 1;
        const newId = uuidV4();
        newMilestoneIds.push(newId);
        append({
          milestone_id: newId,
          name: `Milestone #${milestoneNumber}`,
          due_date: '',
          files: [file.id],
        });
      });

      // Add to selected group if one is selected
      if (selectedGroupId && newMilestoneIds.length > 0) {
        setMilestoneGroups((prev) =>
          prev.map((g) =>
            g.id === selectedGroupId
              ? { ...g, milestoneIds: [...g.milestoneIds, ...newMilestoneIds] }
              : g,
          ),
        );
      }
    }
  };

  const addSingleMilestone = () => {
    const milestoneNumber = fields.length + 1;
    const newId = uuidV4();

    append({
      milestone_id: newId, // Store our ID in a custom property
      name: `Milestone #${milestoneNumber}`,
      due_date: '',
    });

    // Add to selected group if one is selected
    if (selectedGroupId) {
      setMilestoneGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroupId ? { ...g, milestoneIds: [...g.milestoneIds, newId] } : g,
        ),
      );
    }
  };

  const onSubmit = (data: FormValues) => {
    dispatch(setTimelineSettings(data));
  };

  const getGroupMilestones = (groupId: string) =>
    timelineMilestones.filter((milestone) => {
      const milestoneId = milestone.milestone_id;
      if (!milestoneId) return false;
      const group = milestoneGroups.find((g) => g.id === groupId);
      return group ? group.milestoneIds.includes(milestoneId) : false;
    });

  const ungroupedMilestones = timelineMilestones.filter((milestone) => {
    const milestoneId = milestone.milestone_id;
    if (!milestoneId) return true;
    return !milestoneGroups.some((group) => group.milestoneIds.includes(milestoneId));
  });

  const handleAddMilestone = (groupId: string | null) => {
    setSelectedGroupId(groupId === 'ungrouped' ? null : groupId);
    setShowMatrixPopup(true);
  };

  const handleMilestoneEdit = (
    milestoneId: string,
    field: 'name' | 'due_date' | 'custom_status',
    value: string | number,
    _isCreated: boolean,
  ) => {
    if (field === 'custom_status') return;
    const nextValue = String(value);
    const index = (formData.milestones || []).findIndex(
      (milestone) => (milestone.milestone_id || milestone.id) === milestoneId,
    );
    if (index === -1) return;
    const current = formData.milestones?.[index];
    if (!current) return;
    update(index, { ...current, [field]: nextValue });
    setValue(`milestones.${index}.${field}`, nextValue, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleDeleteMilestone = (milestoneId: string) => {
    const index = (formData.milestones || []).findIndex(
      (milestone) => (milestone.milestone_id || milestone.id) === milestoneId,
    );
    if (index === -1) return;
    remove(index);
    setMilestoneGroups((prev) =>
      prev.map((group) => ({
        ...group,
        milestoneIds: group.milestoneIds.filter((id) => id !== milestoneId),
      })),
    );
  };

  const handleStartEditGroup = (groupId: string, currentName: string) => {
    setEditingGroupId(groupId);
    setEditingGroupName(currentName);
  };

  const handleFinishEditGroup = () => {
    if (!editingGroupId) return;
    const trimmedName = editingGroupName.trim();
    if (trimmedName) {
      setMilestoneGroups((prev) =>
        prev.map((group) =>
          group.id === editingGroupId ? { ...group, name: trimmedName } : group,
        ),
      );
    }
    setEditingGroupId(null);
    setEditingGroupName('');
  };

  const handleDeleteGroup = (e: React.MouseEvent, groupId: string) => {
    e.stopPropagation();
    setMilestoneGroups((prev) => prev.filter((group) => group.id !== groupId));
  };

  const handleDragStart = (e: React.DragEvent, milestoneId: string) => {
    setDraggedMilestoneId(milestoneId);
    const group = milestoneGroups.find((g) => g.milestoneIds.includes(milestoneId));
    setDraggedFromGroupId(group?.id ?? null);
    setDraggedStartY(e.clientY);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedMilestoneId(null);
    setDraggedFromGroupId(null);
    setDraggedStartY(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetGroupId: string) => {
    e.preventDefault();
    if (!draggedMilestoneId) return;
    setMilestoneGroups((prev) => {
      const withoutMilestone = prev.map((group) => ({
        ...group,
        milestoneIds: group.milestoneIds.filter((id) => id !== draggedMilestoneId),
      }));

      if (targetGroupId === 'ungrouped') {
        return withoutMilestone;
      }

      return withoutMilestone.map((group) => {
        if (group.id !== targetGroupId) return group;
        if (group.milestoneIds.includes(draggedMilestoneId)) return group;
        return { ...group, milestoneIds: [...group.milestoneIds, draggedMilestoneId] };
      });
    });
    setDraggedMilestoneId(null);
  };

  return (
    <>
      <style>{customScrollbarCSS}</style>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit(onSubmit)(e);
        }}
      >
        <Card className='bid-request__card'>
          <CardHeader
            className='bid-request__card-header'
            cardTitle='Project Timeline & Deliverables'
            description='Set project timeline, milestones, and configure deliverables'
          />

          <Card variant='contained' color='secondary'>
            <CardHeader
              size='small'
              cardTitle='Timeline Settings'
              className='bid-request__card-section-header'
            />
            <CardContent>
              <Flex
                className='bid-request__row bid-request__row--third'
                style={{ alignItems: 'end', marginBottom: '8px' }}
              >
                <Controller
                  name='bid_due_date'
                  control={control}
                  rules={{ required: 'Bid due date is required' }}
                  render={({ field }) => (
                    <TextField
                      required
                      {...field}
                      label='Tentative Start Date'
                      size='medium'
                      variant='surface'
                      type='date'
                      minDate={dayjs().format('YYYY-MM-DD')}
                    />
                  )}
                />
                <Controller
                  name='project_due_date'
                  rules={{ required: 'Project due date is required' }}
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label='Project Due Date'
                      required
                      color='default'
                      size='medium'
                      variant='surface'
                      type='date'
                      minDate={dayjs().format('YYYY-MM-DD')}
                    />
                  )}
                />
                <Controller
                  name='rush_job'
                  control={control}
                  render={({ field }) => (
                    <Button
                      asChild
                      variant='surface'
                      color='default'
                      style={{ display: 'inline-flex' }}
                      onClick={(e) => {
                        const target = e.target as HTMLElement;
                        // Avoid double-toggle when the click originates from the checkbox itself
                        // (Radix Checkbox renders as a <button> and is wrapped with a <label> when label is provided).
                        if (target.closest('button') || target.closest('label')) return;
                        field.onChange(!field.value);
                      }}
                    >
                      <Box style={{ display: 'inline-flex' }}>
                        <Checkbox
                          label='Rush Job'
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </Box>
                    </Button>
                  )}
                />
              </Flex>
            </CardContent>
          </Card>

          {/* Matrix Popup */}
          <MilestoneMatrixPopup
            isOpen={showMatrixPopup}
            onClose={() => setShowMatrixPopup(false)}
            files={orderedFiles}
            languages={orderedLanguages}
            onAddByLanguage={addMilestonesByLanguage}
            onAddByFiles={addMilestonesByFiles}
            onAddByAllCombinations={(selectedCells) => {
              // Create milestones for selected cells
              const newMilestoneIds: string[] = [];
              const baseNumber = fields.length;
              selectedCells.forEach((cellId, index) => {
                const [fileIdx, langIdx] = cellId.split('-').map(Number);
                const file = orderedFiles[fileIdx];
                const lang = orderedLanguages[langIdx];

                if (file && lang) {
                  const newId = uuidV4();
                  append({
                    id: newId,
                    name: `Milestone #${baseNumber + index + 1}`,
                    due_date: '',
                    files: [file.id],
                    languages: [lang],
                    milestone_id: newId,
                  });
                  newMilestoneIds.push(newId);
                }
              });

              // Add to selected group if one is selected
              if (selectedGroupId && newMilestoneIds.length > 0) {
                setMilestoneGroups((prev) =>
                  prev.map((g) =>
                    g.id === selectedGroupId
                      ? { ...g, milestoneIds: [...g.milestoneIds, ...newMilestoneIds] }
                      : g,
                  ),
                );
              }
            }}
            onAddBySelection={(selectedCells) => {
              // Create a single milestone for the selected cells
              const selectedArray = Array.from(selectedCells);
              if (selectedArray.length === 0) return;

              const filesToAdd: string[] = [];
              const languagesToAdd: string[] = [];

              selectedArray.forEach((cellId) => {
                const [fileIdx, langIdx] = cellId.split('-').map(Number);
                const file = orderedFiles[fileIdx];
                const lang = orderedLanguages[langIdx];

                if (file && !filesToAdd.includes(file.id)) {
                  filesToAdd.push(file.id);
                }
                if (lang && !languagesToAdd.includes(lang)) {
                  languagesToAdd.push(lang);
                }
              });

              if (filesToAdd.length > 0 && languagesToAdd.length > 0) {
                const newId = uuidV4();
                append({
                  id: newId,
                  name: `Milestone #${fields.length + 1}`,
                  due_date: '',
                  files: filesToAdd,
                  languages: languagesToAdd,
                  milestone_id: newId,
                });

                // Add to selected group if one is selected
                if (selectedGroupId) {
                  setMilestoneGroups((prev) =>
                    prev.map((g) =>
                      g.id === selectedGroupId
                        ? { ...g, milestoneIds: [...g.milestoneIds, newId] }
                        : g,
                    ),
                  );
                }
              }
            }}
            onAddSingle={addSingleMilestone}
          />

          <VisuallyHidden>
            <Divider className='bid-request__divider' my='4' />
          </VisuallyHidden>

          {/* Milestone Groups Kanban Board */}
          <Card style={{ marginTop: '24px' }} color='gray' variant='classic' disablePadding>
            <CardHeader
              divider
              cardTitle='Milestone Groups'
              description='Create and manage milestone groups'
              endSlot={
                <Button
                  variant='outlined'
                  color='default'
                  startIcon={<IconPlus />}
                  onClick={() => {
                    const groupNumber = milestoneGroups.length + 1;
                    setMilestoneGroups((prev) => [
                      ...prev,
                      { id: uuidV4(), name: `Group ${groupNumber}`, milestoneIds: [] },
                    ]);
                  }}
                >
                  Add Group
                </Button>
              }
            />

            {milestoneGroups.length === 0 && timelineMilestones.length === 0 ? (
              <EmptyContent
                withIconBox
                icon={<IconFlag />}
                size='small'
                title='No milestone groups yet'
                description='Create a group to start adding milestones'
              />
            ) : (
              <ScrollArea style={{ maxHeight: 650 }} scrollbars='both' type='auto'>
                <Flex
                  style={{
                    display: 'flex',
                    padding: 'var(--card-padding)',
                    gap: 'var(--space-4)',
                    flex: 1,
                    paddingBottom: '8px',
                  }}
                  onDragOver={handleDragOver}
                  onDrop={(e: React.DragEvent) => handleDrop(e, 'ungrouped')}
                >
                  {milestoneGroups.map((group) => (
                    <MilestoneGroupColumn
                      key={group.id}
                      group={group}
                      isUngrouped={false}
                      milestones={getGroupMilestones(group.id)}
                      editedMilestones={new Map()}
                      editedCreatedMilestones={new Map()}
                      selectedGhostIds={new Set()}
                      deletedGhostIds={new Set()}
                      customStatuses={[]}
                      formattedFiles={formattedFiles}
                      targetLanguages={targetLanguages}
                      draggedMilestoneId={draggedMilestoneId}
                      editingGroupId={editingGroupId}
                      editingGroupName={editingGroupName}
                      deletedGroupIds={new Set()}
                      hideGhostActions={true}
                      showDelete={true}
                      onDeleteMilestone={handleDeleteMilestone}
                      enableUngroupedDrop={true}
                      onUngroupedDrop={(e: React.DragEvent) => handleDrop(e, 'ungrouped')}
                      draggedFromGroupId={draggedFromGroupId}
                      draggedStartY={draggedStartY}
                      onMilestoneClick={() => undefined}
                      onMilestoneEdit={handleMilestoneEdit}
                      onGhostIconClick={() => undefined}
                      onDeleteGhostMilestone={() => undefined}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onRemoveNewlyAdded={() => undefined}
                      onStartEditGroup={handleStartEditGroup}
                      onFinishEditGroup={handleFinishEditGroup}
                      onEditNameChange={setEditingGroupName}
                      onDeleteGroup={handleDeleteGroup}
                      onAddMilestone={handleAddMilestone}
                    />
                  ))}

                  {ungroupedMilestones.length > 0 && (
                    <MilestoneGroupColumn
                      group={null}
                      isUngrouped={true}
                      milestones={ungroupedMilestones}
                      editedMilestones={new Map()}
                      editedCreatedMilestones={new Map()}
                      selectedGhostIds={new Set()}
                      deletedGhostIds={new Set()}
                      customStatuses={[]}
                      formattedFiles={formattedFiles}
                      targetLanguages={targetLanguages}
                      draggedMilestoneId={draggedMilestoneId}
                      editingGroupId={editingGroupId}
                      editingGroupName={editingGroupName}
                      deletedGroupIds={new Set()}
                      hideGhostActions={true}
                      showDelete={true}
                      onDeleteMilestone={handleDeleteMilestone}
                      onMilestoneClick={() => undefined}
                      onMilestoneEdit={handleMilestoneEdit}
                      onGhostIconClick={() => undefined}
                      onDeleteGhostMilestone={() => undefined}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onRemoveNewlyAdded={() => undefined}
                      onStartEditGroup={handleStartEditGroup}
                      onFinishEditGroup={handleFinishEditGroup}
                      onEditNameChange={setEditingGroupName}
                      onDeleteGroup={handleDeleteGroup}
                      onAddMilestone={handleAddMilestone}
                    />
                  )}
                </Flex>
              </ScrollArea>
            )}
          </Card>

          {/*<h4 className="bid-request__card-heading">Required Deliverables</h4>*/}
          {/*<p className="bid-request__card-description" style={{ marginBottom: '6px' }}>*/}
          {/*  Files automatically selected based on your translation methodology requirements*/}
          {/*</p>*/}
          {/*<p className="bid-request__card-section-header">Required Fields</p>*/}
          {/*<div className="bid-request__row bid-request__row--half">*/}
          {/*  <Controller name="target_files" control={control} render={({ field }) => <Checkbox label="Target Files" checked={field.value} onCheckedChange={field.onChange} />} />*/}
          {/*  <Controller name="source_files" control={control} render={({ field }) => <Checkbox label="Source Files" checked={field.value} onCheckedChange={field.onChange} />} />*/}
          {/*</div>*/}
          {/*<p className="bid-request__card-section-header">Optional Fields</p>*/}
          {/*<div className="bid-request__row bid-request__row--half">*/}
          {/*  <Controller name="certificates" control={control} render={({ field }) => <Checkbox label="Certificates" checked={field.value} onCheckedChange={field.onChange} />} />*/}
          {/*</div>*/}
        </Card>
        <StepsChangeButtons
          isDisabled={!isValid}
          onSubmit={() => {
            void handleSubmit(onSubmit)();
          }}
        />
      </form>
    </>
  );
};
