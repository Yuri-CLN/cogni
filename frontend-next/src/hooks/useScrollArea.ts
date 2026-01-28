'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsScrollAreaEnabled } from '@/store/selectors/layoutSelectors';
import { setScrollAreaEnabled } from '@/store/slices/layoutSlice';

interface UseScrollAreaOptions {
  enabled?: boolean;
}

interface UseScrollAreaReturn {
  enable: () => void;
  disable: () => void;
  toggle: () => void;
  isEnabled: boolean;
}

/**
 * Hook for managing ScrollArea visibility in AppLayout
 * Automatically sets the state on mount and resets it on unmount
 *
 * @param options - Configuration options
 * @param options.enabled - Whether ScrollArea should be enabled (default: true)
 * @returns Object with control functions and current state
 *
 * @example
 * // Disable ScrollArea for this page
 * useScrollArea({ enabled: false });
 *
 * @example
 * // With control functions
 * const { enable, disable, isEnabled } = useScrollArea({ enabled: false });
 */
export function useScrollArea(options: UseScrollAreaOptions = {}): UseScrollAreaReturn {
  const { enabled = true } = options;
  const dispatch = useAppDispatch();
  const isScrollAreaEnabled = useAppSelector(selectIsScrollAreaEnabled);

  // Set state on mount and when enabled prop changes
  useEffect(() => {
    dispatch(setScrollAreaEnabled(enabled));

    // Reset to default (true) on unmount
    return () => {
      dispatch(setScrollAreaEnabled(true));
    };
  }, [dispatch, enabled]);

  return {
    enable: () => dispatch(setScrollAreaEnabled(true)),
    disable: () => dispatch(setScrollAreaEnabled(false)),
    toggle: () => dispatch(setScrollAreaEnabled(!isScrollAreaEnabled)),
    isEnabled: isScrollAreaEnabled,
  };
}
