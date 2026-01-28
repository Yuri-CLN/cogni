'use client';

import { useEffect, useRef } from 'react';
import { refreshToken } from '@/services/refresh-token.service';

const getTokenExpiration = (): number | null => {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|; )access_token_expires_at=([^;]*)/);
  return match ? parseInt(decodeURIComponent(match[1]), 10) : null;
};

const shouldRefreshToken = (expirationMs: number): boolean => {
  const now = Date.now();
  const twoMinutesMs = 2 * 60 * 1000;
  return expirationMs - now <= twoMinutesMs;
};

export const useAutoRefresh = (enabled: boolean) => {
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastRefreshTimeRef = useRef<number>(0);

  const checkAndRefresh = async () => {
    if (!enabled) return;

    const expiration = getTokenExpiration();
    if (!expiration) return;

    const now = Date.now();
    const timeSinceLastRefresh = now - lastRefreshTimeRef.current;

    if (timeSinceLastRefresh < 120_000 && lastRefreshTimeRef.current > 0) {
      return;
    }

    if (shouldRefreshToken(expiration)) {
      await refreshToken();
      lastRefreshTimeRef.current = now;
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!enabled) return;

    setTimeout(() => {
      void checkAndRefresh();
    }, 2_000);
    checkIntervalRef.current = setInterval(() => {
      void checkAndRefresh();
    }, 30_000);

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [enabled]);

  return { checkAndRefresh };
};
