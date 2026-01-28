import { useRef } from 'react';

export interface RequestState {
  localesRequesting: boolean;
  organizationsRequesting: boolean;
  projectsRequesting: boolean;
}

export const useRequestDeduplication = () => {
  const requestStateRef = useRef<RequestState>({
    localesRequesting: false,
    organizationsRequesting: false,
    projectsRequesting: false,
  });

  const setRequestState = (key: keyof RequestState, value: boolean) => {
    requestStateRef.current[key] = value;
  };

  const isRequesting = (key: keyof RequestState): boolean => {
    return requestStateRef.current[key];
  };

  return { requestStateRef, setRequestState, isRequesting };
};

export const createDeduplicatedRequest = <T>(
  requestFn: () => Promise<T>,
  isAlreadyRequesting: () => boolean,
  setRequesting: (requesting: boolean) => void,
  fallbackValue: T,
) => {
  return async (): Promise<T> => {
    if (isAlreadyRequesting()) {
      return fallbackValue;
    }

    setRequesting(true);
    try {
      return await requestFn();
    } finally {
      setRequesting(false);
    }
  };
};
