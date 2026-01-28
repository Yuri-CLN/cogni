'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ExtendedMilestone, MilestoneEdits } from './types';
import { useAppData } from '@/context/AppDataContext';
import { toast } from '@/hooks/use-toast';
import { api } from '@/lib/api';
import type { CustomStatus } from '@/types/AppData';
import type { TMilestoneGroup } from '@/types/bidTypes';

export function useMilestonesData(projectId: string, projectMilestoneGroups?: TMilestoneGroup[]) {
  const [apiMilestones, setApiMilestones] = useState<ExtendedMilestone[]>([]);
  const [apiMilestoneGroups, setApiMilestoneGroups] = useState<TMilestoneGroup[]>([]);
  const [loadingMilestones, setLoadingMilestones] = useState(false);

  const fetchMilestones = useCallback(
    async (bypassCache: boolean = false) => {
      setLoadingMilestones(true);
      try {
        // Check cache first
        const { readDataFromStorage, writeDataToStorage } = await import(
          '@/services/mock/localStorage'
        );
        const currentData = readDataFromStorage();

        const MILESTONES_CACHE_DURATION = 30 * 60 * 1000; // 30 minutes
        const cachedData = currentData.milestonesCache?.[projectId];

        if (cachedData && !bypassCache) {
          const cacheAge = Date.now() - cachedData.timestamp;
          if (cacheAge < MILESTONES_CACHE_DURATION) {
            const cache = cachedData as unknown as {
              milestones?: ExtendedMilestone[];
              milestone_groups?: TMilestoneGroup[];
            };
            setApiMilestones(cache.milestones || []);
            setApiMilestoneGroups(cache.milestone_groups || []);
            setLoadingMilestones(false);
            return;
          }
        }

        // Fetch from API
        const response = await api.get<{
          milestones?: ExtendedMilestone[];
          milestone_groups?: TMilestoneGroup[];
        }>(`/hermes-api/v1/projects/${projectId}/milestones`);

        if (!response.success || !response.data) {
          throw new Error(`Failed to fetch milestones: ${response.message || response.status}`);
        }

        const responseData = response.data;
        const fetchedMilestones: ExtendedMilestone[] = responseData.milestones || [];
        const fetchedGroups: TMilestoneGroup[] = responseData.milestone_groups || [];

        setApiMilestones(fetchedMilestones);
        setApiMilestoneGroups(fetchedGroups);

        // Update cache
        const updatedData = {
          ...currentData,
          milestonesCache: {
            ...currentData.milestonesCache,
            [projectId]: {
              milestones: fetchedMilestones,
              milestone_groups: fetchedGroups,
              timestamp: Date.now(),
            },
          },
        };
        writeDataToStorage(updatedData);
      } catch (error) {
        console.error('❌ Error fetching milestones:', error);
        toast.error({
          title: 'Error Loading Milestones',
          description: 'Failed to load milestones. Please refresh the page.',
        });
      } finally {
        setLoadingMilestones(false);
      }
    },
    [projectId],
  );

  // Use API data if available, otherwise fall back to project parameters
  const milestoneGroups: TMilestoneGroup[] =
    apiMilestoneGroups.length > 0 ? apiMilestoneGroups : projectMilestoneGroups || [];

  const timelineMilestones: ExtendedMilestone[] = apiMilestones;

  useEffect(() => {
    if (projectId) {
      fetchMilestones();
    }
  }, [projectId, fetchMilestones]);

  return {
    apiMilestones,
    setApiMilestones,
    apiMilestoneGroups,
    setApiMilestoneGroups,
    milestoneGroups,
    timelineMilestones,
    loadingMilestones,
    fetchMilestones,
  };
}

export function useCustomStatuses() {
  const { getCustomStatuses } = useAppData();
  const [customStatuses, setCustomStatuses] = useState<CustomStatus[]>([]);

  const loadCustomStatuses = useCallback(async () => {
    try {
      const milestoneStatuses = await getCustomStatuses('milestones');
      setCustomStatuses(milestoneStatuses);
    } catch (error) {
      console.error('Error loading custom statuses:', error);
    }
  }, [getCustomStatuses]);

  useEffect(() => {
    loadCustomStatuses();
  }, [loadCustomStatuses]);

  return {
    customStatuses,
    loadCustomStatuses,
  };
}

export function useMilestoneEditing(
  deletedGroupIds: Set<string>,
  setHasChanges: (hasChanges: boolean) => void,
) {
  const [editedMilestones, setEditedMilestones] = useState<Map<string, MilestoneEdits>>(new Map());
  const [editedCreatedMilestones, setEditedCreatedMilestones] = useState<
    Map<string, MilestoneEdits>
  >(new Map());
  const [selectedGhostIds, setSelectedGhostIds] = useState<Set<string>>(new Set());
  const [deletedGhostIds, setDeletedGhostIds] = useState<Set<string>>(new Set());

  const handleMilestoneEdit = useCallback(
    (
      milestoneId: string,
      field: 'name' | 'due_date' | 'custom_status',
      value: string | number,
      isCreated: boolean = false,
    ) => {
      if (isCreated) {
        setEditedCreatedMilestones((prev) => {
          const newMap = new Map(prev);
          const existing = newMap.get(milestoneId) || {};
          newMap.set(milestoneId, { ...existing, [field]: value });
          setHasChanges(true);
          return newMap;
        });
      } else {
        setEditedMilestones((prev) => {
          const newMap = new Map(prev);
          const existing = newMap.get(milestoneId) || {};
          newMap.set(milestoneId, { ...existing, [field]: value });
          setHasChanges(
            newMap.size > 0 ||
              selectedGhostIds.size > 0 ||
              deletedGhostIds.size > 0 ||
              deletedGroupIds.size > 0,
          );
          return newMap;
        });
      }
    },
    [selectedGhostIds, deletedGhostIds, deletedGroupIds, setHasChanges],
  );

  const handleGhostIconClick = useCallback(
    (e: React.MouseEvent, milestoneId: string) => {
      e.stopPropagation();
      setSelectedGhostIds((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(milestoneId)) {
          newSet.delete(milestoneId);
        } else {
          newSet.add(milestoneId);
        }
        setHasChanges(
          newSet.size > 0 ||
            editedMilestones.size > 0 ||
            deletedGhostIds.size > 0 ||
            deletedGroupIds.size > 0,
        );
        return newSet;
      });
      setDeletedGhostIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(milestoneId);
        return newSet;
      });
    },
    [editedMilestones, deletedGhostIds, deletedGroupIds, setHasChanges],
  );

  const handleDeleteGhostMilestone = useCallback(
    (e: React.MouseEvent, milestoneId: string) => {
      e.stopPropagation();
      setDeletedGhostIds((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(milestoneId)) {
          newSet.delete(milestoneId);
        } else {
          newSet.add(milestoneId);
        }
        setHasChanges(
          newSet.size > 0 ||
            selectedGhostIds.size > 0 ||
            editedMilestones.size > 0 ||
            deletedGroupIds.size > 0,
        );
        return newSet;
      });
      setSelectedGhostIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(milestoneId);
        return newSet;
      });
    },
    [selectedGhostIds, editedMilestones, deletedGroupIds, setHasChanges],
  );

  return {
    editedMilestones,
    setEditedMilestones,
    editedCreatedMilestones,
    setEditedCreatedMilestones,
    selectedGhostIds,
    setSelectedGhostIds,
    deletedGhostIds,
    setDeletedGhostIds,
    handleMilestoneEdit,
    handleGhostIconClick,
    handleDeleteGhostMilestone,
  };
}

export function useDragAndDrop(
  milestoneGroups: TMilestoneGroup[],
  setApiMilestoneGroups: React.Dispatch<React.SetStateAction<TMilestoneGroup[]>>,
  setHasChanges: (hasChanges: boolean) => void,
) {
  const [draggedMilestoneId, setDraggedMilestoneId] = useState<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, milestoneId: string) => {
    setDraggedMilestoneId(milestoneId);
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedMilestoneId(null);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, targetGroupId: string) => {
      e.preventDefault();
      if (!draggedMilestoneId) return;

      const updatedGroups = [...milestoneGroups].map((group) => {
        // Remove milestone from current group if it's there
        if (group.milestoneIds.includes(draggedMilestoneId)) {
          return {
            ...group,
            milestoneIds: group.milestoneIds.filter((id: string) => id !== draggedMilestoneId),
          };
        }
        // Add milestone to target group (only if not ungrouped)
        if (group.id === targetGroupId && targetGroupId !== 'ungrouped') {
          return {
            ...group,
            milestoneIds: [...group.milestoneIds, draggedMilestoneId],
          };
        }
        return group;
      });

      // Only update if there are actual changes
      const hasChanges = milestoneGroups.some((group, idx) => {
        const updatedGroup = updatedGroups[idx];
        return (
          group.milestoneIds.length !== updatedGroup.milestoneIds.length ||
          group.milestoneIds.some((id, i) => id !== updatedGroup.milestoneIds[i])
        );
      });

      if (hasChanges) {
        setApiMilestoneGroups(updatedGroups);
        setHasChanges(true);
      }
      setDraggedMilestoneId(null);
    },
    [draggedMilestoneId, milestoneGroups, setApiMilestoneGroups, setHasChanges],
  );

  return {
    draggedMilestoneId,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop,
  };
}
