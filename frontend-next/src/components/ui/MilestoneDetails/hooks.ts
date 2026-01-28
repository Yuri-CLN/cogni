'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { Milestone, UseMilestoneCommentsResult, UseMilestoneStatusResult } from './types';
import { buildApiUrl } from '@/config/api';
import { toast } from '@/hooks/use-toast';
import type { AppData, Comment, CommunicationGroup, CustomStatus } from '@/types/AppData';

export const useMilestoneComments = (
  isOpen: boolean,
  activeTab: string,
  milestone: Milestone,
  projectId: string,
  data: AppData,
  onMilestoneUpdate?: () => void,
): UseMilestoneCommentsResult => {
  const [milestoneComments, setMilestoneComments] = useState<Comment[]>([]);
  const fetchLatestCommentsRef = React.useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    if (!isOpen || !projectId || activeTab !== 'comments') return;

    // Use task_id (Zendesk ticket ID) for created milestones
    // Drafted milestones don't have task_id, so we can't fetch comments from the API
    const milestoneTicketId = milestone?.task_id;
    if (!milestoneTicketId) {
      console.log('⚠️ Milestone has no task_id (not created yet), skipping API fetch');
      setMilestoneComments([]);
      return;
    }

    // Function to fetch latest comments from backend
    const fetchLatestComments = async () => {
      try {
        console.log('🔄 Fetching milestone comments for ticket:', milestoneTicketId);
        const response = await fetch(
          buildApiUrl(`/hermes-api/v1/milestones/${milestoneTicketId}/comments`),
          {
            credentials: 'include',
          },
        );

        if (!response.ok) {
          console.error(
            'Failed to refresh milestone comments:',
            response.status,
            response.statusText,
          );
          return;
        }

        const result = (await response.json()) as { comments?: Comment[] };
        const newComments = result.comments || [];

        console.log('✅ Fetched milestone comments:', newComments.length);

        setMilestoneComments(newComments);

        // Update cache
        try {
          const { readDataFromStorage, writeDataToStorage } = await import(
            '@/services/mock/localStorage'
          );
          const currentData = readDataFromStorage();

          if (currentData.assignmentsCache?.assignments?.[projectId]) {
            const communications =
              currentData.assignmentsCache.assignments[projectId].response?.communications;

            if (communications?.groups) {
              // Find or create milestone group
              const milestoneGroupIndex = communications.groups.findIndex(
                (g) => g.type === 'milestone' && String(g.id) === String(milestoneTicketId),
              );

              if (milestoneGroupIndex >= 0) {
                // Update existing group
                const group = communications.groups[milestoneGroupIndex];
                group.comments = newComments;
              } else {
                // Add new group for milestone
                communications.groups.push({
                  type: 'milestone',
                  id: milestoneTicketId,
                  comments: newComments,
                } satisfies CommunicationGroup);
              }

              // Write back to storage
              writeDataToStorage(currentData);
            }
          }
        } catch (cacheError) {
          console.error('Failed to update cache:', cacheError);
        }
      } catch (error) {
        console.error('Error refreshing milestone comments:', error);
      }
    };

    // Store fetchLatestComments in ref so handleSendComment can call it
    fetchLatestCommentsRef.current = fetchLatestComments;

    // Load initial comments from cache
    const loadInitialComments = () => {
      const communications =
        data.assignmentsCache?.assignments?.[projectId]?.response?.communications;

      if (communications?.groups) {
        const milestoneGroup = communications.groups.find(
          (g) => g.type === 'milestone' && String(g.id) === String(milestoneTicketId),
        );
        const initialComments: Comment[] = milestoneGroup?.comments ?? [];
        console.log(
          '📖 Found',
          initialComments.length,
          'comments in cache for milestone',
          milestoneTicketId,
        );
        setMilestoneComments(initialComments);
      } else {
        console.log('📖 No communications in cache, setting empty array');
        setMilestoneComments([]);
      }
    };

    loadInitialComments();

    // Set up polling interval (every 3 seconds like assignment modal)
    const intervalId = setInterval(() => {
      void fetchLatestComments();
    }, 3000);

    // Fetch immediately
    fetchLatestComments();

    // Cleanup
    return () => {
      clearInterval(intervalId);
    };
  }, [
    isOpen,
    activeTab,
    milestone?.task_id,
    milestone?.id,
    projectId,
    data.assignmentsCache?.assignments,
  ]);

  const handleSendComment = useCallback(
    async (message: string, attachments?: File[]) => {
      // Use task_id for created milestones, id for drafted ones
      const milestoneTicketId = milestone?.task_id || milestone?.id;
      if (!milestoneTicketId) return;

      try {
        // Validate that we have either a message or attachments
        const hasMessage = message && message.trim().length > 0;
        const hasAttachments = attachments && attachments.length > 0;

        if (!hasMessage && !hasAttachments) {
          console.error('Cannot post empty comment without attachments');
          return;
        }

        const formData = new FormData();
        formData.append('body', message || '');
        formData.append('public', 'true');

        // Add attachments if any
        if (hasAttachments) {
          attachments.forEach((file) => {
            formData.append('files', file);
          });
        }

        const response = await fetch(
          buildApiUrl(`/hermes-api/v1/milestones/${milestoneTicketId}/comments`),
          {
            method: 'POST',
            body: formData,
          },
        );

        if (response.ok) {
          // Immediately fetch fresh comments after posting (don't wait for polling)
          if (fetchLatestCommentsRef.current) {
            console.log('🔄 Immediately fetching fresh milestone comments after posting');
            await fetchLatestCommentsRef.current();
          }

          // Clear assignment cache and trigger UI refresh (silent, no toast)
          try {
            const { clearProjectAssignmentsCache, fetchProjectAssignments } = await import(
              '@/services/assignments.service'
            );
            await clearProjectAssignmentsCache(projectId);

            // Refetch assignments to get updated comments
            await fetchProjectAssignments(projectId);
          } catch (cacheError) {
            console.warn('Failed to clear assignment cache:', cacheError);
          }

          // Trigger update if callback provided
          if (onMilestoneUpdate) {
            onMilestoneUpdate();
          }
        } else {
          const errorData = (await response.json().catch(() => ({}))) as { detail?: string };
          console.error('Failed to post comment:', errorData.detail || response.statusText);
        }
      } catch (error) {
        console.error('Error submitting comment:', error);
      }
    },
    [milestone?.task_id, milestone?.id, projectId, onMilestoneUpdate],
  );

  return {
    milestoneComments,
    handleSendComment,
  };
};

export const useMilestoneStatus = (
  isOpen: boolean,
  milestone: Milestone,
  getCustomStatuses: (formType: string) => Promise<CustomStatus[]>,
  onMilestoneUpdate?: () => void,
): UseMilestoneStatusResult => {
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [customStatuses, setCustomStatuses] = useState<CustomStatus[]>([]);

  // Load custom statuses when modal opens - filtered by form type 'milestones'
  useEffect(() => {
    if (!isOpen) return; // Only load when modal is open

    const loadStatuses = async () => {
      console.log('🔍 [MilestoneDetailsModal] Loading custom statuses for milestones...');
      const statuses = await getCustomStatuses('milestones');
      console.log('✅ [MilestoneDetailsModal] Loaded custom statuses:', statuses.length, statuses);
      setCustomStatuses(statuses);
    };
    loadStatuses();
  }, [isOpen, getCustomStatuses]);

  // Set initial selected status from milestone
  useEffect(() => {
    // Don't run until we have custom statuses loaded
    if (customStatuses.length === 0) return;

    // Check if milestone has custom_status_label (the name)
    const statusLabel = milestone?.custom_status_label || milestone?.customStatusLabel;

    if (statusLabel) {
      // Milestone already has the status label/name
      setSelectedStatus(statusLabel);
    } else {
      // If no status is set, find the default or use first available
      const defaultStatus = customStatuses.find((s) => s.default === true);
      if (defaultStatus) {
        setSelectedStatus(defaultStatus.agent_label || defaultStatus.name);
      } else if (customStatuses.length > 0) {
        // Set to first available status (usually "Open")
        const firstStatus = customStatuses[0];
        setSelectedStatus(firstStatus.agent_label || firstStatus.name);
      }
    }
  }, [milestone?.custom_status_label, milestone?.customStatusLabel, milestone?.id, customStatuses]);

  const handleUpdateStatus = useCallback(async () => {
    // Use task_id for created milestones, id for drafted ones
    const milestoneTicketId = milestone?.task_id || milestone?.id;
    if (!selectedStatus || !milestoneTicketId) return;

    // Find the status ID by label/name
    const status = customStatuses.find(
      (s) => s.agent_label === selectedStatus || s.name === selectedStatus,
    );
    if (!status) return;

    setIsUpdatingStatus(true);
    try {
      const response = await fetch(buildApiUrl(`/hermes-api/v1/milestones/${milestoneTicketId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          custom_status_id: status.id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update milestone status');
      }

      toast.success({
        title: 'Status Updated',
        description: 'Milestone status has been updated successfully',
      });

      // Trigger a refresh
      if (onMilestoneUpdate) {
        onMilestoneUpdate();
      }
    } catch (error) {
      console.error('Error updating milestone status:', error);
      toast.error({
        title: 'Update Failed',
        description: 'Failed to update milestone status. Please try again.',
      });
    } finally {
      setIsUpdatingStatus(false);
    }
  }, [selectedStatus, milestone?.task_id, milestone?.id, customStatuses, onMilestoneUpdate]);

  const isStatusChanged = useMemo(() => {
    const currentStatusLabel = milestone?.custom_status_label || milestone?.customStatusLabel;
    if (!currentStatusLabel || !selectedStatus) return false;
    return currentStatusLabel !== selectedStatus;
  }, [milestone?.custom_status_label, milestone?.customStatusLabel, selectedStatus]);

  return {
    customStatuses,
    selectedStatus,
    isStatusChanged,
    isUpdatingStatus,
    handleUpdateStatus,
    setSelectedStatus,
  };
};
