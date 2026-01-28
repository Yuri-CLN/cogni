'use client';

import { useCallback, useEffect, useState } from 'react';
import type { IProjectRequest } from '@/app/review-bids/_types';
import { api } from '@/lib/api';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

export function useProjectRequest(bidId: string | undefined) {
  const [projectRequest, setProjectRequest] = useState<IProjectRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjectRequest = useCallback(async () => {
    if (!bidId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<IProjectRequest>(`/hermes-api/v1/project-requests/${bidId}`);
      if (!res.success) throw new Error(res.message || 'Failed to load project request');

      setProjectRequest(res.data ?? null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : isRecord(err) && typeof err.message === 'string'
            ? err.message
            : 'Failed to load project request';
      setError(message);
      setProjectRequest(null);
    } finally {
      setLoading(false);
    }
  }, [bidId]);

  useEffect(() => {
    fetchProjectRequest();
  }, [fetchProjectRequest]);

  return { projectRequest, loading, error, refetch: fetchProjectRequest };
}
