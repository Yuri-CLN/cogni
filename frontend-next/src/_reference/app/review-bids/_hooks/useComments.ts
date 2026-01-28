'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ITicketComment } from '@/app/review-bids/_types';
import { buildApiUrl } from '@/config/api';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function extractComments(payload: unknown): ITicketComment[] {
  if (!isRecord(payload)) return [];
  const top = payload.comments;
  if (Array.isArray(top)) return top as ITicketComment[];
  if (isRecord(top) && Array.isArray(top.comments)) return top.comments as ITicketComment[];
  return [];
}

function getToken(): string | null {
  if (typeof window !== 'undefined') {
    const match = document.cookie.match(/(?:^|; )access_token=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : null;
  }
  return null;
}

export function useComments(bidId: string | undefined) {
  const [comments, setComments] = useState<ITicketComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchComments = useCallback(async () => {
    if (!bidId) return;
    setLoading(true);
    try {
      const res = await fetch(buildApiUrl(`/hermes-api/v1/project-requests/${bidId}/comments`), {
        credentials: 'include',
      });
      const data: unknown = await res.json();
      setComments(extractComments(data));
    } catch (err) {
      console.error('Failed to fetch comments', err);
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [bidId]);

  const refreshCommentsQuietly = useCallback(async () => {
    if (!bidId) return;
    try {
      const res = await fetch(buildApiUrl(`/hermes-api/v1/project-requests/${bidId}/comments`), {
        credentials: 'include',
      });
      const data: unknown = await res.json();
      setComments(extractComments(data));
    } catch (err) {
      console.error('Failed to refresh comments quietly', err);
      // Don't clear comments on error during quiet refresh
    }
  }, [bidId]);

  const sendMessage = useCallback(
    async (message: string, attachments?: File[]) => {
      // Validate that we have a message (required)
      const hasMessage = message && message.trim().length > 0;

      if (!bidId || !hasMessage) {
        console.error('Cannot post empty comment - message is required');
        return;
      }

      setSending(true);
      try {
        const formData = new FormData();
        formData.append('comment', message);
        formData.append('public', 'true');

        // Add attachments if any
        if (attachments && attachments.length > 0) {
          attachments.forEach((file) => formData.append('files', file));
        }

        const token = getToken();
        const res = await fetch(buildApiUrl(`/hermes-api/v1/project-requests/${bidId}/comments`), {
          method: 'POST',
          body: formData,
          credentials: 'include',
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        if (res.ok) {
          // Clear the project assignment cache and reload comments quietly
          try {
            const { clearProjectAssignmentsCache } = await import('@/services/assignments.service');
            await clearProjectAssignmentsCache(bidId);

            // Reload comments without showing loading state
            await refreshCommentsQuietly();
          } catch (cacheError) {
            console.warn('Failed to clear project assignments cache:', cacheError);

            // Even if cache clearing fails, still try to reload comments quietly
            await refreshCommentsQuietly();
          }
        } else {
          const errorData: unknown = await res.json().catch(() => ({}));
          const detail =
            isRecord(errorData) && typeof errorData.detail === 'string'
              ? errorData.detail
              : undefined;
          console.error('Failed to send comment:', detail || res.statusText);
        }
      } catch (err) {
        console.error('Error sending comment', err);
      } finally {
        setSending(false);
      }
    },
    [bidId, refreshCommentsQuietly],
  );

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  return { comments, loading, sending, fetchComments, sendMessage };
}
