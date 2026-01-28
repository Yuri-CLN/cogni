'use client';

import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { RuleFilterStateV1 } from '../types';

const DEFAULT_STATE: RuleFilterStateV1 = { version: 1, rules: [] };

export interface UseRuleFilterPersistenceResult {
  state: RuleFilterStateV1;
  setState: Dispatch<SetStateAction<RuleFilterStateV1>>;
  clear: () => void;
  storageKey?: string;
}

export function useRuleFilterPersistence(options: {
  key?: string;
  version?: number;
  debounceMs?: number;
  initialState?: RuleFilterStateV1;
}): UseRuleFilterPersistenceResult {
  const { key, version = 1, debounceMs = 200, initialState = DEFAULT_STATE } = options;

  const storageKey = useMemo(() => {
    if (!key) return undefined;
    return `datagrid:${key}:ruleFilter:v${version}`;
  }, [key, version]);

  const [state, setState] = useState<RuleFilterStateV1>(initialState);
  const saveTimerRef = useRef<number | null>(null);
  const didLoadRef = useRef(false);

  useEffect(() => {
    if (!storageKey) return;
    if (didLoadRef.current) return;
    didLoadRef.current = true;

    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as RuleFilterStateV1;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.rules)) {
        setState(parsed);
      }
    } catch {
      // Ignore localStorage/JSON errors
    }
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey) return;
    if (!didLoadRef.current) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    saveTimerRef.current = window.setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // Ignore localStorage errors
      }
    }, debounceMs);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [state, storageKey, debounceMs]);

  const clear = () => {
    setState(DEFAULT_STATE);
    if (!storageKey) return;
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore localStorage errors
    }
  };

  return { state, setState, clear, storageKey };
}
