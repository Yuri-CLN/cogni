'use client';

import React, { createContext, type FC, type ReactNode, useContext } from 'react';
import { useAutoRefresh } from './hooks/useAutoRefresh';
import { useSessionController } from './hooks/useSessionController';
import { useAppSelector } from '@/store/hooks';
import { selectIsSwitchingOrganization } from '@/store/selectors/organizationsSelectors';

import { SessionModal } from './ui/SessionModal';

interface SessionContextProps {
  isWarningVisible: boolean;
  isExpiredModalOpen: boolean;
  continueSession: () => void;
  handleLogin: () => void;
  handleLogout: () => void;
  showExpired: () => void;
  remainingSeconds: number;
}

const SessionContext = createContext<SessionContextProps | undefined>(undefined);

export const useSession = () => {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession inside SessionProvider');
  return ctx;
};

export const SessionProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const session = useSessionController();
  const isSwitchingOrganization = useAppSelector(selectIsSwitchingOrganization);

  // Disable auto refresh during org switch to prevent refresh_token races.
  useAutoRefresh(!session.isExpiredModalOpen && !isSwitchingOrganization);

  return (
    <SessionContext.Provider value={session}>
      {children}
      <SessionModal />
    </SessionContext.Provider>
  );
};
