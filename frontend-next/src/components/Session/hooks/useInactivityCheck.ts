'use client';

import { useEffect, useRef } from 'react';

const setLastActivityCookie = (): void => {
  const now = Date.now();
  document.cookie = `last_activity=${now}; path=/; secure; samesite=lax`;
};

const getLastActivity = (): number => {
  if (typeof document === 'undefined') return Date.now();
  const match = document.cookie.match(/(?:^|; )last_activity=([^;]*)/);
  return match ? parseInt(decodeURIComponent(match[1]), 10) : Date.now();
};

const getInactivityTime = (): number => {
  return Date.now() - getLastActivity();
};

export const useInactivityCheck = () => {
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const updateActivity = () => {
    setLastActivityCookie();
  };

  const checkInactivity = () => {
    const inactiveTime = getInactivityTime();
    Math.floor(inactiveTime / (60 * 1000));
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    updateActivity();

    const activityEvents = ['mousedown', 'keypress', 'scroll', 'click'];

    activityEvents.forEach((event) => {
      document.addEventListener(event, updateActivity, true);
    });

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        updateActivity();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    checkIntervalRef.current = setInterval(checkInactivity, 30_000);

    return () => {
      activityEvents.forEach((event) => {
        document.removeEventListener(event, updateActivity, true);
      });
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, []);

  return {
    updateActivity,
    getInactivityTime,
    getLastActivity,
  };
};
