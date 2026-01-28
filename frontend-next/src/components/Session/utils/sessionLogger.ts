'use client';

import { INACTIVITY_EXPIRE_TIME, INACTIVITY_WARNING_TIME } from '../constants';

const formatTime = (ms: number): string => {
  const minutes = Math.floor(ms / (60 * 1000));
  const seconds = Math.floor((ms % (60 * 1000)) / 1000);
  return `${minutes}m ${seconds}s`;
};

export const logSessionStatus = (inactivityTime: number) => {
  const timeToWarning = Math.max(0, INACTIVITY_WARNING_TIME - inactivityTime);
  const timeToExpire = Math.max(0, INACTIVITY_EXPIRE_TIME - inactivityTime);

  console.log(
    `%cSession Status:%c\n` +
      `Time to warning: ${formatTime(timeToWarning)}\n` +
      `Time to expire: ${formatTime(timeToExpire)}`,
    'color: #4CAF50; font-weight: bold',
    'color: inherit',
  );
};
