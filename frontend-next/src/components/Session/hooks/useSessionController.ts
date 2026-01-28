'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { INACTIVITY_EXPIRE_TIME, INACTIVITY_WARNING_TIME, WARNING_DURATION } from '../constants';
import { logSessionStatus } from '../utils/sessionLogger';
import { useInactivityCheck } from './useInactivityCheck';
import {logoutSilent, logout, redirectToLogin} from '@/services/logout.service';

export const useSessionController = () => {
  const [isWarningVisible, setIsWarningVisible] = useState(false);
  const [isExpiredModalOpen, setIsExpiredModalOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(WARNING_DURATION);

  const loggerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { getInactivityTime, updateActivity } = useInactivityCheck();

  const showExpired = useCallback(() => {
    setIsWarningVisible(false);
    setIsExpiredModalOpen(true);
  }, []);

  const continueSession = useCallback(() => {
    setIsWarningVisible(false);
    setIsExpiredModalOpen(false);
    updateActivity();
  }, [updateActivity]);

  const handleLogin = useCallback(() => {
    setIsExpiredModalOpen(false);
    setIsWarningVisible(false);
    updateActivity();
  }, [updateActivity]);

  const handleLogout = async () => {
    await logout();
    redirectToLogin();
  };

  const checkSessionState = useCallback(() => {
    const inactivityTime = getInactivityTime();

    if (inactivityTime >= INACTIVITY_EXPIRE_TIME) {
      if (!isExpiredModalOpen) {
        showExpired();

        void logoutSilent();
      }
      return;
    }

    if (inactivityTime >= INACTIVITY_WARNING_TIME) {
      const remaining = Math.max(0, Math.floor((INACTIVITY_EXPIRE_TIME - inactivityTime) / 1000));

      setRemainingSeconds(remaining);

      if (!isWarningVisible && !isExpiredModalOpen) {
        setIsWarningVisible(true);
      }
    } else {
      if (isWarningVisible) {
        setIsWarningVisible(false);
        setRemainingSeconds(WARNING_DURATION);
      }
    }
  }, [getInactivityTime, isWarningVisible, isExpiredModalOpen, showExpired]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    checkSessionState();
    const stateIntervalId = setInterval(checkSessionState, 1000);
    const logStatus = () => logSessionStatus(getInactivityTime());
    logStatus();
    loggerIntervalRef.current = setInterval(logStatus, 30_000);

    return () => {
      clearInterval(stateIntervalId);
      if (loggerIntervalRef.current) {
        clearInterval(loggerIntervalRef.current);
      }
    };
  }, [checkSessionState, getInactivityTime]);

  return {
    isWarningVisible,
    isExpiredModalOpen,
    remainingSeconds,
    continueSession,
    handleLogin,
    handleLogout,
    showExpired,
  };
};
