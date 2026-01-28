'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Theme } from '@radix-ui/themes';
import { Toaster as Sonner } from 'sonner';
import { useTheme } from '@/hooks/useTheme';

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { mounted } = useTheme();
  const [documentTheme, setDocumentTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (!mounted) return;

    const updateTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setDocumentTheme(isDark ? 'dark' : 'light');
    };

    updateTheme();

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, [mounted]);

  const sonnerTheme = mounted ? documentTheme : 'light';

  if (!mounted || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <Theme accentColor='indigo' grayColor='slate' panelBackground='solid'>
      <Sonner
        theme={sonnerTheme}
        position='bottom-center'
        richColors
        closeButton
        expand={false}
        offset='1rem'
        className='toaster'
        {...props}
      />
    </Theme>,
    document.body,
  );
};

export { Toaster };
