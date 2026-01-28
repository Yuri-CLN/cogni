'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import React, { type ReactNode, Suspense, useEffect, useRef } from 'react';
import GlobalLoader from './GlobalLoader';
import { LoadingContextProvider, useLoading } from './LoadingContext';

// Component that initializes loading logic on route change
const LoadingInitializer = ({ children }: { children: ReactNode }) => {
  const { startLoading, stopLoading } = useLoading();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Start loading on route change
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    startLoading();
    timeoutRef.current = setTimeout(() => {
      stopLoading();
      timeoutRef.current = null;
    }, 1000);
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        stopLoading();
      }
    };
  }, [pathname, searchParams, startLoading, stopLoading]);

  return <>{children}</>;
};

interface LoadingProviderProps {
  children: ReactNode;
}

export function LoadingProvider({ children }: LoadingProviderProps) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoadingContextProvider>
        <LoadingInitializer>
          <GlobalLoader />
          {children}
        </LoadingInitializer>
      </LoadingContextProvider>
    </Suspense>
  );
}

export default LoadingProvider;
