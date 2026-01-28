'use client';

import React, { createContext, type ReactNode, useContext, useState } from 'react';

type ScaleValue = '90%' | '95%' | '100%' | '105%' | '110%';

interface ScaleContextType {
  scale: ScaleValue;
  setScale: (scale: ScaleValue) => void;
}

const ScaleContext = createContext<ScaleContextType | undefined>(undefined);

interface ScaleProviderProps {
  children: ReactNode;
  defaultScale?: ScaleValue;
}

export function ScaleProvider({ children, defaultScale = '100%' }: ScaleProviderProps) {
  const [scale, setScale] = useState<ScaleValue>(defaultScale);

  return <ScaleContext.Provider value={{ scale, setScale }}>{children}</ScaleContext.Provider>;
}

export function useScale() {
  const context = useContext(ScaleContext);
  if (context === undefined) {
    throw new Error('useScale must be used within a ScaleProvider');
  }
  return context;
}
