'use client';

import dayjs from 'dayjs';
import { IconPlus, IconX } from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { v4 as uuidV4 } from 'uuid';
import { MilestoneMatrixPopup } from '@/app/bid-request/_components/MilestoneMatrixPopup';
import { StepsChangeButtons } from '@/app/bid-request/_components/StepsChangeButtons';
import { formatCustomLocale } from '@/app/bid-request/_utils';
import { Button, Card, Checkbox, LocaleTag, TextField, Tooltip } from '@/components/ui';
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

// Custom scrollbar styles
const customScrollbarStyle = {
  scrollbarWidth: 'thin' as const,
  scrollbarColor: 'var(--gray-8) var(--gray-3)',
};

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
      milestones: (timelineSettings.milestones || []).map((m) => ({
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

  const { fields, append, remove } = useFieldArray({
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
      const milestonesWithIds = (timelineSettings.milestones || []).map((m: TMilestone) => ({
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
  useState(() => {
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
  });

  // Get ordered files and languages
  const getOrderedFiles = () => {
    const allFiles = [...files, ...placeholders];
    if (fileOrder.length === 0) {
      return allFiles;
    }
    return fileOrder
      .map((id) => allFiles.find((f) => f.id === id))
      .filter((f): f is (typeof allFiles)[number] => f !== undefined);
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
          <h4 className='bid-request__card-heading'>Project Timeline & Deliverables</h4>
          <p className='bid-request__card-description'>
            Set project timeline, milestones, and configure deliverables
          </p>

          <p className='bid-request__card-section-header'>Timeline Settings 2</p>
          <div
            className='bid-request__row bid-request__row--third'
            style={{ alignItems: 'end', marginBottom: '8px' }}
          >
            <Controller
              name='bid_due_date'
              control={control}
              rules={{ required: 'Bid due date is required' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label='Tentative Start Date *'
                  variant='contained'
                  size='small'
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
                  label='Project Due Date *'
                  variant='contained'
                  size='small'
                  type='date'
                  minDate={dayjs().format('YYYY-MM-DD')}
                />
              )}
            />
            <Controller
              name='rush_job'
              control={control}
              render={({ field }) => (
                <Checkbox label='Rush Job' checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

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
              selectedCells.forEach((cellId, idx) => {
                const [fileIdx, langIdx] = cellId.split('-').map(Number);
                const file = orderedFiles[fileIdx];
                const lang = orderedLanguages[langIdx];

                if (file && lang) {
                  const newId = uuidV4();
                  append({
                    id: newId,
                    name: `Milestone #${baseNumber + idx + 1}`,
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

          <div
            style={{
              width: '100%',
              height: '1px',
              backgroundColor: 'var(--gray-6)',
              margin: '24px 0',
            }}
          />

          {/* Milestone Groups Kanban Board */}
          <div style={{ marginTop: '24px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <div>
                <h4 className='bid-request__card-heading'>Milestone Groups</h4>
                <p
                  style={{
                    fontSize: '13px',
                    color: 'var(--gray-10)',
                    margin: 0,
                  }}
                >
                  Create and manage milestone groups
                </p>
              </div>
              <button
                onClick={() => {
                  const groupNumber = milestoneGroups.length + 1;
                  setMilestoneGroups((prev) => [
                    ...prev,
                    { id: uuidV4(), name: `Group ${groupNumber}`, milestoneIds: [] },
                  ]);
                }}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'var(--gray-3)',
                  borderRadius: '6px',
                  border: '1px dashed var(--gray-7)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13px',
                  fontWeight: '500',
                  color: 'var(--gray-11)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--gray-4)';
                  e.currentTarget.style.borderColor = 'var(--accent-7)';
                  e.currentTarget.style.color = 'var(--accent-11)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--gray-3)';
                  e.currentTarget.style.borderColor = 'var(--gray-7)';
                  e.currentTarget.style.color = 'var(--gray-11)';
                }}
              >
                <IconPlus size={16} />
                Add Group
              </button>
            </div>

            <div
              className='custom-scrollbar'
              style={{
                display: 'flex',
                gap: '16px',
                overflowX: 'auto',
                overflowY: 'hidden',
                paddingBottom: '8px',
                maxHeight: '650px',
                maxWidth: 'calc(100vw - 450px)',
                ...customScrollbarStyle,
              }}
            >
              {(() => {
                const ungroupedMilestones = fields.filter((field: TMilestone & { id: string }) => {
                  const milestoneId = field.milestone_id;
                  return (
                    !milestoneId ||
                    !milestoneGroups.some((g) => g.milestoneIds.includes(milestoneId))
                  );
                });

                // Determine if we should use full width (1-3 groups) or static width (4+ groups)
                const totalColumns = milestoneGroups.length + 1; // +1 for ungrouped
                const useFullWidth = totalColumns <= 3;

                return (
                  <>
                    {milestoneGroups.map((group) => {
                      const groupMilestones = fields.filter(
                        (field: TMilestone & { id: string }) =>
                          field.milestone_id && group.milestoneIds.includes(field.milestone_id),
                      );

                      return (
                        <div
                          key={group.id}
                          style={{
                            width: useFullWidth
                              ? `calc((100% - ${(totalColumns - 1) * 16}px) / ${totalColumns})`
                              : '280px',
                            flexShrink: 0,
                            flexGrow: 0,
                            backgroundColor: 'transparent',
                            borderRadius: '8px',
                            border: '2px solid var(--gray-6)',
                            display: 'flex',
                            flexDirection: 'column',
                            maxHeight: '600px',
                            transition: 'all 0.2s ease',
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                          onDragLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.currentTarget.style.backgroundColor = 'transparent';
                            if (draggedMilestoneId) {
                              setMilestoneGroups((prev) =>
                                prev.map((g) => ({
                                  ...g,
                                  milestoneIds:
                                    g.id === group.id
                                      ? [...g.milestoneIds, draggedMilestoneId]
                                      : g.milestoneIds,
                                })),
                              );
                              setDraggedMilestoneId(null);
                            }
                          }}
                        >
                          <div
                            style={{
                              padding: '12px 16px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              justifyContent: 'space-between',
                              backgroundColor: 'transparent',
                              borderTopLeftRadius: '8px',
                              borderTopRightRadius: '8px',
                            }}
                          >
                            {editingGroupId === group.id ? (
                              <input
                                type='text'
                                value={editingGroupName}
                                onChange={(e) => setEditingGroupName(e.target.value)}
                                onBlur={() => {
                                  if (editingGroupName.trim()) {
                                    setMilestoneGroups((prev) =>
                                      prev.map((g) =>
                                        g.id === group.id
                                          ? { ...g, name: editingGroupName.trim() }
                                          : g,
                                      ),
                                    );
                                  }
                                  setEditingGroupId(null);
                                  setEditingGroupName('');
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.currentTarget.blur();
                                  } else if (e.key === 'Escape') {
                                    setEditingGroupId(null);
                                    setEditingGroupName('');
                                  }
                                }}
                                style={{
                                  flex: 1,
                                  padding: '0',
                                  fontSize: '14px',
                                  fontWeight: '600',
                                  border: 'none',
                                  borderBottom: '2px solid var(--accent-6)',
                                  borderRadius: '0',
                                  outline: 'none',
                                  backgroundColor: 'transparent',
                                  color: 'var(--gray-12)',
                                }}
                                autoFocus
                              />
                            ) : (
                              <span
                                onClick={() => {
                                  setEditingGroupId(group.id);
                                  setEditingGroupName(group.name);
                                }}
                                style={{
                                  flex: 1,
                                  fontSize: '14px',
                                  fontWeight: '600',
                                  color: 'var(--gray-12)',
                                  cursor: 'text',
                                  userSelect: 'none',
                                }}
                              >
                                {group.name}
                              </span>
                            )}
                            <button
                              onClick={() => {
                                setMilestoneGroups((prev) => prev.filter((g) => g.id !== group.id));
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                color: 'var(--gray-10)',
                                transition: 'color 0.2s ease',
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--red-9)')}
                              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--gray-10)')}
                            >
                              <IconX size={16} />
                            </button>
                          </div>

                          {/* Group Milestones */}
                          <div
                            className='custom-scrollbar'
                            style={{
                              padding: '8px',
                              flex: 1,
                              overflowY: 'auto',
                              minHeight: '100px',
                              ...customScrollbarStyle,
                            }}
                          >
                            {groupMilestones.length === 0 ? (
                              <div
                                style={{
                                  padding: '20px',
                                  textAlign: 'center',
                                  color: 'var(--gray-9)',
                                  fontSize: '13px',
                                  fontStyle: 'italic',
                                }}
                              >
                                No milestones yet
                              </div>
                            ) : (
                              groupMilestones.map((milestone) => {
                                const fieldIndex = fields.findIndex(
                                  (f: TMilestone & { id: string }) =>
                                    f.milestone_id === milestone.milestone_id,
                                );
                                return (
                                  <div
                                    key={milestone.id}
                                    draggable
                                    onDragStart={(e) => {
                                      e.stopPropagation();
                                      setDraggedMilestoneId(milestone.milestone_id || null);
                                      e.dataTransfer.effectAllowed = 'move';
                                    }}
                                    onDragEnd={() => setDraggedMilestoneId(null)}
                                    onClick={(e) => e.stopPropagation()}
                                    style={{
                                      padding: '12px',
                                      marginBottom: '8px',
                                      backgroundColor: 'transparent',
                                      borderRadius: '6px',
                                      border: '1px solid var(--gray-5)',
                                      cursor: 'grab',
                                      transition: 'all 0.2s ease',
                                      position: 'relative',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                                      e.currentTarget.style.borderColor = 'var(--accent-6)';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.boxShadow = 'none';
                                      e.currentTarget.style.borderColor = 'var(--gray-5)';
                                    }}
                                  >
                                    <Controller
                                      name={`milestones.${fieldIndex}.name`}
                                      control={control}
                                      render={({ field }) => (
                                        <input
                                          {...field}
                                          value={field.value || ''}
                                          onChange={(e) => {
                                            field.onChange(e);
                                            console.log('📝 Name changed:', e.target.value);
                                          }}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              e.preventDefault();
                                              e.currentTarget.blur();
                                            }
                                          }}
                                          onClick={(e) => e.stopPropagation()}
                                          onDragStart={(e) => e.stopPropagation()}
                                          style={{
                                            width: '100%',
                                            padding: '4px 8px',
                                            fontSize: '13px',
                                            fontWeight: '500',
                                            color: 'var(--gray-12)',
                                            border: '1px solid transparent',
                                            borderRadius: '4px',
                                            backgroundColor: 'transparent',
                                            marginBottom: '6px',
                                            cursor: 'text',
                                          }}
                                          onFocus={(e) => {
                                            e.target.style.borderColor = 'var(--accent-6)';
                                            e.target.style.backgroundColor = 'transparent';
                                          }}
                                          onBlur={(e) => {
                                            e.target.style.borderColor = 'transparent';
                                            e.target.style.backgroundColor = 'transparent';
                                          }}
                                        />
                                      )}
                                    />
                                    <div
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        flexWrap: 'wrap',
                                        fontSize: '10px',
                                      }}
                                    >
                                      <Controller
                                        name={`milestones.${fieldIndex}.due_date`}
                                        control={control}
                                        render={({ field }) => (
                                          <input
                                            {...field}
                                            value={field.value || ''}
                                            onChange={(e) => {
                                              field.onChange(e);
                                              console.log('📅 Date changed:', e.target.value);
                                            }}
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') {
                                                e.preventDefault();
                                                e.currentTarget.blur();
                                              }
                                            }}
                                            type='date'
                                            onClick={(e) => e.stopPropagation()}
                                            onDragStart={(e) => e.stopPropagation()}
                                            style={{
                                              padding: '2px 6px',
                                              fontSize: '11px',
                                              border: '1px solid var(--gray-4)',
                                              borderRadius: '4px',
                                              backgroundColor: 'white',
                                              cursor: 'text',
                                              width: '140px',
                                              flexShrink: 0,
                                            }}
                                            onFocus={(e) => {
                                              e.target.style.borderColor = 'var(--accent-6)';
                                            }}
                                            onBlur={(e) => {
                                              e.target.style.borderColor = 'var(--gray-4)';
                                            }}
                                          />
                                        )}
                                      />
                                      {milestone.files && milestone.files.length > 0 && (
                                        <>
                                          {(() => {
                                            const firstFile = milestone.files[0];
                                            const fileObj =
                                              files.find((f) => f.id === firstFile) ||
                                              placeholders.find((p) => p.id === firstFile);
                                            const fileName = fileObj?.name || 'Unknown';
                                            const isPlaceholder = placeholders.some(
                                              (p) => p.id === firstFile,
                                            );

                                            return (
                                              <>
                                                <Tooltip content={fileName}>
                                                  <span
                                                    style={{
                                                      padding: '2px 6px',
                                                      borderRadius: '4px',
                                                      fontSize: '10px',
                                                      fontWeight: '500',
                                                      backgroundColor: isPlaceholder
                                                        ? 'var(--warning-3)'
                                                        : 'var(--accent-3)',
                                                      color: isPlaceholder
                                                        ? 'var(--warning-11)'
                                                        : 'var(--accent-11)',
                                                      cursor: 'pointer',
                                                      display: 'inline-block',
                                                      maxWidth: '120px',
                                                      overflow: 'hidden',
                                                      textOverflow: 'ellipsis',
                                                      whiteSpace: 'nowrap',
                                                      verticalAlign: 'middle',
                                                    }}
                                                  >
                                                    {fileName}
                                                  </span>
                                                </Tooltip>
                                                {milestone.files.length > 1 && (
                                                  <Tooltip
                                                    content={
                                                      <span
                                                        style={{
                                                          fontSize: '12px',
                                                          lineHeight: '1.5',
                                                          display: 'block',
                                                        }}
                                                      >
                                                        <span
                                                          style={{
                                                            fontWeight: 600,
                                                            marginBottom: '6px',
                                                            display: 'block',
                                                          }}
                                                        >
                                                          All Files:
                                                        </span>
                                                        {milestone.files.map(
                                                          (fileId: string, idx: number) => {
                                                            const f =
                                                              files.find((f) => f.id === fileId) ||
                                                              placeholders.find(
                                                                (p) => p.id === fileId,
                                                              );
                                                            return (
                                                              <span
                                                                key={idx}
                                                                style={{
                                                                  margin: '2px 0',
                                                                  display: 'block',
                                                                }}
                                                              >
                                                                • {f?.name || 'Unknown'}
                                                              </span>
                                                            );
                                                          },
                                                        )}
                                                      </span>
                                                    }
                                                  >
                                                    <span
                                                      style={{
                                                        padding: '2px 6px',
                                                        borderRadius: '4px',
                                                        fontSize: '10px',
                                                        fontWeight: '500',
                                                        backgroundColor: 'var(--accent-3)',
                                                        color: 'var(--accent-11)',
                                                        whiteSpace: 'nowrap',
                                                        cursor: 'pointer',
                                                      }}
                                                    >
                                                      +{milestone.files.length - 1} more
                                                    </span>
                                                  </Tooltip>
                                                )}
                                              </>
                                            );
                                          })()}
                                        </>
                                      )}
                                      {milestone.languages && milestone.languages.length > 0 && (
                                        <>
                                          {milestone.languages
                                            .slice(0, 3)
                                            .map((lang: string, idx: number) => (
                                              <LocaleTag
                                                key={idx}
                                                localeCode={lang}
                                                size='small'
                                                variant='table'
                                              />
                                            ))}
                                          {milestone.languages.length > 3 && (
                                            <Tooltip
                                              content={
                                                <span
                                                  style={{
                                                    fontSize: '12px',
                                                    lineHeight: '1.5',
                                                    display: 'block',
                                                  }}
                                                >
                                                  <span
                                                    style={{
                                                      fontWeight: 600,
                                                      marginBottom: '6px',
                                                      display: 'block',
                                                    }}
                                                  >
                                                    All Languages:
                                                  </span>
                                                  {milestone.languages.map(
                                                    (lang: string, idx: number) => (
                                                      <span
                                                        key={idx}
                                                        style={{
                                                          margin: '2px 0',
                                                          display: 'block',
                                                        }}
                                                      >
                                                        • {formatCustomLocale(lang)}
                                                      </span>
                                                    ),
                                                  )}
                                                </span>
                                              }
                                            >
                                              <span
                                                style={{
                                                  padding: '2px 6px',
                                                  borderRadius: '4px',
                                                  fontSize: '10px',
                                                  fontWeight: '500',
                                                  backgroundColor: 'var(--accent-3)',
                                                  color: 'var(--accent-11)',
                                                  whiteSpace: 'nowrap',
                                                  cursor: 'pointer',
                                                }}
                                              >
                                                +{milestone.languages.length - 3} more
                                              </span>
                                            </Tooltip>
                                          )}
                                        </>
                                      )}
                                    </div>
                                    <button
                                      type='button'
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        remove(fieldIndex);
                                      }}
                                      style={{
                                        position: 'absolute',
                                        top: '4px',
                                        right: '4px',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: '4px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        color: 'var(--gray-9)',
                                        transition: 'color 0.2s ease',
                                      }}
                                      onMouseEnter={(e) =>
                                        (e.currentTarget.style.color = 'var(--red-9)')
                                      }
                                      onMouseLeave={(e) =>
                                        (e.currentTarget.style.color = 'var(--gray-9)')
                                      }
                                    >
                                      <IconX size={14} />
                                    </button>
                                  </div>
                                );
                              })
                            )}
                          </div>

                          {/* Add Milestone Button */}
                          <div
                            style={{
                              padding: '12px',
                              borderTop: '1px solid var(--gray-5)',
                              backgroundColor: 'transparent',
                              borderBottomLeftRadius: '8px',
                              borderBottomRightRadius: '8px',
                            }}
                          >
                            <Button
                              className='bid-request__button'
                              startIcon={<IconPlus />}
                              variant='ghost'
                              size='small'
                              fullWidth
                              onClick={() => {
                                setSelectedGroupId(group.id);
                                setShowMatrixPopup(true);
                              }}
                            >
                              Add Milestone
                            </Button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Ungrouped Milestones Column */}
                    {fields.length > 0 && ungroupedMilestones.length > 0 && (
                      <div
                        style={{
                          width: useFullWidth
                            ? `calc((100% - ${(totalColumns - 1) * 16}px) / ${totalColumns})`
                            : '280px',
                          flexShrink: 0,
                          flexGrow: 0,
                          backgroundColor: 'transparent',
                          borderRadius: '8px',
                          border: '2px dashed var(--gray-7)',
                          display: 'flex',
                          flexDirection: 'column',
                          maxHeight: '600px',
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.currentTarget.style.borderColor = 'var(--accent-7)';
                        }}
                        onDragLeave={(e) => {
                          e.currentTarget.style.borderColor = 'var(--gray-7)';
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.currentTarget.style.borderColor = 'var(--gray-7)';
                          if (draggedMilestoneId) {
                            setMilestoneGroups((prev) =>
                              prev.map((g) => ({
                                ...g,
                                milestoneIds: g.milestoneIds.filter(
                                  (id) => id !== draggedMilestoneId,
                                ),
                              })),
                            );
                            setDraggedMilestoneId(null);
                          }
                        }}
                      >
                        <div
                          style={{
                            padding: '12px 16px',
                            borderBottom: '1px solid var(--gray-6)',
                            backgroundColor: 'transparent',
                            borderTopLeftRadius: '8px',
                            borderTopRightRadius: '8px',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '14px',
                              fontWeight: '600',
                              color: 'var(--gray-11)',
                            }}
                          >
                            Ungrouped
                          </span>
                        </div>
                        <div
                          style={{
                            padding: '8px',
                            flex: 1,
                            overflowY: 'auto',
                            minHeight: '100px',
                            ...customScrollbarStyle,
                          }}
                          className='custom-scrollbar'
                        >
                          {ungroupedMilestones.length === 0 ? (
                            <div
                              style={{
                                padding: '20px',
                                textAlign: 'center',
                                color: 'var(--gray-9)',
                                fontSize: '13px',
                                fontStyle: 'italic',
                              }}
                            >
                              No ungrouped milestones
                            </div>
                          ) : (
                            ungroupedMilestones.map((milestone) => {
                              const fieldIndex = fields.findIndex(
                                (f: TMilestone & { id: string }) =>
                                  f.milestone_id === milestone.milestone_id,
                              );
                              return (
                                <div
                                  key={milestone.id}
                                  draggable
                                  onDragStart={(e) => {
                                    e.stopPropagation();
                                    setDraggedMilestoneId(milestone.milestone_id || null);
                                    e.dataTransfer.effectAllowed = 'move';
                                  }}
                                  onDragEnd={() => setDraggedMilestoneId(null)}
                                  onClick={(e) => e.stopPropagation()}
                                  style={{
                                    padding: '12px',
                                    marginBottom: '8px',
                                    backgroundColor: 'transparent',
                                    borderRadius: '6px',
                                    border: '1px solid var(--gray-5)',
                                    cursor: 'grab',
                                    transition: 'all 0.2s ease',
                                    position: 'relative',
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                                    e.currentTarget.style.borderColor = 'var(--accent-6)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.boxShadow = 'none';
                                    e.currentTarget.style.borderColor = 'var(--gray-5)';
                                  }}
                                >
                                  <Controller
                                    name={`milestones.${fieldIndex}.name`}
                                    control={control}
                                    render={({ field }) => (
                                      <input
                                        {...field}
                                        value={field.value || ''}
                                        onChange={(e) => {
                                          field.onChange(e);
                                          console.log('📝 Name changed:', e.target.value);
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            e.preventDefault();
                                            e.currentTarget.blur();
                                          }
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        onDragStart={(e) => e.stopPropagation()}
                                        style={{
                                          width: '100%',
                                          padding: '4px 8px',
                                          fontSize: '13px',
                                          fontWeight: '500',
                                          color: 'var(--gray-12)',
                                          border: '1px solid transparent',
                                          borderRadius: '4px',
                                          backgroundColor: 'transparent',
                                          marginBottom: '6px',
                                          cursor: 'text',
                                        }}
                                        onFocus={(e) => {
                                          e.target.style.borderColor = 'var(--accent-6)';
                                          e.target.style.backgroundColor = 'var(--gray-1)';
                                        }}
                                        onBlur={(e) => {
                                          e.target.style.borderColor = 'transparent';
                                          e.target.style.backgroundColor = 'transparent';
                                        }}
                                      />
                                    )}
                                  />
                                  <div
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                      flexWrap: 'wrap',
                                      fontSize: '10px',
                                    }}
                                  >
                                    <Controller
                                      name={`milestones.${fieldIndex}.due_date`}
                                      control={control}
                                      render={({ field }) => (
                                        <input
                                          {...field}
                                          value={field.value || ''}
                                          onChange={(e) => {
                                            field.onChange(e);
                                            console.log('📅 Date changed:', e.target.value);
                                          }}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                              e.preventDefault();
                                              e.currentTarget.blur();
                                            }
                                          }}
                                          type='date'
                                          onClick={(e) => e.stopPropagation()}
                                          onDragStart={(e) => e.stopPropagation()}
                                          style={{
                                            padding: '2px 6px',
                                            fontSize: '11px',
                                            border: '1px solid var(--gray-4)',
                                            borderRadius: '4px',
                                            backgroundColor: 'transparent',
                                            cursor: 'text',
                                            width: '140px',
                                            flexShrink: 0,
                                          }}
                                          onFocus={(e) => {
                                            e.target.style.borderColor = 'var(--accent-6)';
                                          }}
                                          onBlur={(e) => {
                                            e.target.style.borderColor = 'var(--gray-4)';
                                          }}
                                        />
                                      )}
                                    />
                                    {milestone.files && milestone.files.length > 0 && (
                                      <>
                                        {(() => {
                                          const firstFile = milestone.files[0];
                                          const fileObj =
                                            files.find((f) => f.id === firstFile) ||
                                            placeholders.find((p) => p.id === firstFile);
                                          const fileName = fileObj?.name || 'Unknown';
                                          const isPlaceholder = placeholders.some(
                                            (p) => p.id === firstFile,
                                          );

                                          return (
                                            <>
                                              <Tooltip content={fileName}>
                                                <span
                                                  style={{
                                                    padding: '2px 6px',
                                                    borderRadius: '4px',
                                                    fontSize: '10px',
                                                    fontWeight: '500',
                                                    backgroundColor: isPlaceholder
                                                      ? 'var(--warning-3)'
                                                      : 'var(--accent-3)',
                                                    color: isPlaceholder
                                                      ? 'var(--warning-11)'
                                                      : 'var(--accent-11)',
                                                    cursor: 'pointer',
                                                    display: 'inline-block',
                                                    maxWidth: '120px',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                    verticalAlign: 'middle',
                                                  }}
                                                >
                                                  {fileName}
                                                </span>
                                              </Tooltip>
                                              {milestone.files.length > 1 && (
                                                <Tooltip
                                                  content={
                                                    <span
                                                      style={{
                                                        fontSize: '12px',
                                                        lineHeight: '1.5',
                                                        display: 'block',
                                                      }}
                                                    >
                                                      <span
                                                        style={{
                                                          fontWeight: 600,
                                                          marginBottom: '6px',
                                                          display: 'block',
                                                        }}
                                                      >
                                                        All Files:
                                                      </span>
                                                      {milestone.files.map(
                                                        (fileId: string, idx: number) => {
                                                          const f =
                                                            files.find((f) => f.id === fileId) ||
                                                            placeholders.find(
                                                              (p) => p.id === fileId,
                                                            );
                                                          return (
                                                            <span
                                                              key={idx}
                                                              style={{
                                                                margin: '2px 0',
                                                                display: 'block',
                                                              }}
                                                            >
                                                              • {f?.name || 'Unknown'}
                                                            </span>
                                                          );
                                                        },
                                                      )}
                                                    </span>
                                                  }
                                                >
                                                  <span
                                                    style={{
                                                      padding: '2px 6px',
                                                      borderRadius: '4px',
                                                      fontSize: '10px',
                                                      fontWeight: '500',
                                                      backgroundColor: 'var(--accent-3)',
                                                      color: 'var(--accent-11)',
                                                      whiteSpace: 'nowrap',
                                                      cursor: 'pointer',
                                                    }}
                                                  >
                                                    +{milestone.files.length - 1} more
                                                  </span>
                                                </Tooltip>
                                              )}
                                            </>
                                          );
                                        })()}
                                      </>
                                    )}
                                    {milestone.languages && milestone.languages.length > 0 && (
                                      <>
                                        {milestone.languages
                                          .slice(0, 3)
                                          .map((lang: string, idx: number) => (
                                            <LocaleTag
                                              key={idx}
                                              localeCode={lang}
                                              size='small'
                                              variant='table'
                                            />
                                          ))}
                                        {milestone.languages.length > 3 && (
                                          <Tooltip
                                            content={
                                              <span
                                                style={{
                                                  fontSize: '12px',
                                                  lineHeight: '1.5',
                                                  display: 'block',
                                                }}
                                              >
                                                <span
                                                  style={{
                                                    fontWeight: 600,
                                                    marginBottom: '6px',
                                                    display: 'block',
                                                  }}
                                                >
                                                  All Languages:
                                                </span>
                                                {milestone.languages.map(
                                                  (lang: string, idx: number) => (
                                                    <span
                                                      key={idx}
                                                      style={{ margin: '2px 0', display: 'block' }}
                                                    >
                                                      • {formatCustomLocale(lang)}
                                                    </span>
                                                  ),
                                                )}
                                              </span>
                                            }
                                          >
                                            <span
                                              style={{
                                                padding: '2px 6px',
                                                borderRadius: '4px',
                                                fontSize: '10px',
                                                fontWeight: '500',
                                                backgroundColor: 'var(--accent-3)',
                                                color: 'var(--accent-11)',
                                                whiteSpace: 'nowrap',
                                                cursor: 'pointer',
                                              }}
                                            >
                                              +{milestone.languages.length - 3} more
                                            </span>
                                          </Tooltip>
                                        )}
                                      </>
                                    )}
                                  </div>
                                  <button
                                    type='button'
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      remove(fieldIndex);
                                    }}
                                    style={{
                                      position: 'absolute',
                                      top: '4px',
                                      right: '4px',
                                      background: 'none',
                                      border: 'none',
                                      cursor: 'pointer',
                                      padding: '4px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      color: 'var(--gray-9)',
                                      transition: 'color 0.2s ease',
                                    }}
                                    onMouseEnter={(e) =>
                                      (e.currentTarget.style.color = 'var(--red-9)')
                                    }
                                    onMouseLeave={(e) =>
                                      (e.currentTarget.style.color = 'var(--gray-9)')
                                    }
                                  >
                                    <IconX size={14} />
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>

                        {/* Add Milestone Button */}
                        <div
                          style={{
                            padding: '12px',
                            borderTop: '1px solid var(--gray-5)',
                            backgroundColor: 'var(--gray-1)',
                            borderBottomLeftRadius: '8px',
                            borderBottomRightRadius: '8px',
                          }}
                        >
                          <Button
                            className='bid-request__button'
                            startIcon={<IconPlus />}
                            variant='ghost'
                            size='small'
                            fullWidth
                            onClick={() => {
                              setSelectedGroupId(null);
                              setShowMatrixPopup(true);
                            }}
                          >
                            Add Milestone
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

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
