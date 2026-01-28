'use client';

import { Tooltip } from '@radix-ui/themes';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (theme === undefined) {
      setTheme('light');
    }
  }, [theme, setTheme]);

  if (!mounted) return null;

  const currentTheme = theme === undefined ? 'light' : theme;
  const isDark = currentTheme === 'dark';

  return (
    <Tooltip content={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
      <Button
        isIconOnly
        variant='text'
        color='default'
        size='small'
        aria-label='Toggle theme'
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
      >
        {isDark ? <IconMoon /> : <IconSun />}
      </Button>
    </Tooltip>
  );
}
