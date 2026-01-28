'use client';

import React from 'react';
import { useLoading } from './LoadingContext';

const GlobalLoader = () => {
  const { isLoading } = useLoading();

  if (!isLoading) return null;

  return (
    <div className='fixed left-0 right-0 top-0 z-50 flex h-px overflow-hidden'>
      <div className='animate-loading-bar h-full w-full bg-primary' />
    </div>
  );
};

export default GlobalLoader;
