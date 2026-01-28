'use client';

import type { FC } from 'react';
import { useSession } from '../SessionProvider';
import ExpiredDialog from './ExpiredDialog';
import WarningDialog from './WarningDialog';

export const SessionModal: FC = () => {
  const { isWarningVisible, isExpiredModalOpen } = useSession();

  return (
    <>
      {isWarningVisible && <WarningDialog />}
      {isExpiredModalOpen && <ExpiredDialog />}
    </>
  );
};

export default SessionModal;
