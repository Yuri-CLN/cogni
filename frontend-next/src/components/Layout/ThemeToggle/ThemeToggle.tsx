'use client';

import { IconDeviceDesktop, IconMoon, IconSun } from '@tabler/icons-react';
import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { Button, Divider, SegmentedControl, Select, Text, Tooltip } from '@/components/ui';
import { useThemePreferences } from '@/context/ThemePreferencesContext';
import { useTheme } from '@/hooks/useTheme';

export type ThemeMode = 'light' | 'dark' | 'system';
export type InterfaceTheme = 'classic' | 'modern';

interface ThemeToggleProps {
  variant?: 'button' | 'select' | 'settings' | 'segmented';
  showSystem?: boolean;
  showInterfaceTheme?: boolean;
  className?: string;
}

export function ThemeToggle({
  variant = 'button',
  showSystem = false,
  showInterfaceTheme = false,
  className,
}: ThemeToggleProps) {
  const { theme, setTheme, mounted, resolvedTheme } = useTheme();
  const [interfaceTheme, setInterfaceTheme] = useState<InterfaceTheme>('classic');
  // Use theme preferences from context - single source of truth
  const { preferences, updatePreferences } = useThemePreferences();

  useEffect(() => {
    // Initialize interface theme from body class or localStorage
    if (typeof window !== 'undefined') {
      const savedInterfaceTheme = localStorage.getItem('interface-theme') as InterfaceTheme;
      if (savedInterfaceTheme) {
        setInterfaceTheme(savedInterfaceTheme);
        document.body.classList.remove('theme-classic', 'theme-modern');
        document.body.classList.add(`theme-${savedInterfaceTheme}`);
      } else {
        // Set default theme
        document.body.classList.add('theme-classic');
      }
    }
  }, []);

  if (!mounted) return null;

  const current = resolvedTheme;

  // Handle interface theme change
  const handleInterfaceThemeChange = (newTheme: InterfaceTheme) => {
    setInterfaceTheme(newTheme);
    // Add/remove theme class to body
    if (typeof window !== 'undefined') {
      document.body.classList.remove('theme-classic', 'theme-modern');
      document.body.classList.add(`theme-${newTheme}`);
      // Save to localStorage
      localStorage.setItem('interface-theme', newTheme);
    }
  };

  // SegmentedControl variant for UserMenu
  if (variant === 'segmented') {
    const themeItems = [
      {
        value: 'light',
        label: 'Light',
        icon: <IconSun size={16} />,
      },
      {
        value: 'dark',
        label: 'Dark',
        icon: <IconMoon size={16} />,
      },
      ...(showSystem
        ? [
            {
              value: 'system',
              label: 'System',
              icon: <IconDeviceDesktop size={16} />,
            },
          ]
        : []),
    ];

    // Use theme directly, not resolvedTheme, so 'system' option works correctly
    const currentTheme = theme || 'system';

    return (
      <div className={clsx('theme-toggle-segmented', className)}>
        <SegmentedControl
          items={themeItems}
          value={currentTheme}
          onValueChange={(value) => setTheme(value as ThemeMode)}
          size='small'
          variant='surface'
          fullWidth
        />
      </div>
    );
  }

  // Button variant (original)
  if (variant === 'button') {
    return (
      <Tooltip content={`Switch to ${current === 'light' ? 'dark' : 'light'} mode`}>
        <Button
          color='secondary'
          isIconOnly
          size='small'
          onClick={() => setTheme(current === 'light' ? 'dark' : 'light')}
          variant='text'
          className={clsx('theme-toggle hover-effect', className)}
        >
          {current === 'light' ? <IconMoon /> : <IconSun />}
        </Button>
      </Tooltip>
    );
  }

  // Select variant for settings page
  if (variant === 'select') {
    const colorThemeOptions = [
      { value: 'light', label: 'Light', startIcon: <IconSun /> },
      { value: 'dark', label: 'Dark', startIcon: <IconMoon /> },
      ...(showSystem
        ? [
            {
              value: 'system',
              label: 'System',
              startIcon: <IconDeviceDesktop />,
            },
          ]
        : []),
    ];

    const interfaceThemeOptions = [
      { value: 'classic', label: 'Classic' },
      { value: 'modern', label: 'Modern' },
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <Text weight='medium' style={{ marginBottom: '0.5rem' }}>
            Color Theme
          </Text>
          <Select
            value={theme || 'system'}
            onValueChange={(value: string) => setTheme(value as ThemeMode)}
            options={colorThemeOptions}
            placeholder='Select theme'
          />
        </div>

        {showInterfaceTheme && (
          <div>
            <Text weight='medium' style={{ marginBottom: '0.5rem' }}>
              Interface Theme
            </Text>
            <Select
              value={interfaceTheme}
              onValueChange={(value: string) => handleInterfaceThemeChange(value as InterfaceTheme)}
              options={interfaceThemeOptions}
              placeholder='Select interface theme'
            />
          </div>
        )}
      </div>
    );
  }

  // Settings variant (inline switches)
  if (variant === 'settings') {
    const colorThemeOptions = [
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark' },
      ...(showSystem ? [{ value: 'system', label: 'System' }] : []),
    ];

    const interfaceThemeOptions = [
      { value: 'classic', label: 'Classic' },
      { value: 'modern', label: 'Modern' },
    ];

    // Radix UI theme options
    const accentColorOptions = [
      { value: 'blue', label: 'Blue' },
      { value: 'green', label: 'Green' },
      { value: 'red', label: 'Red' },
      { value: 'orange', label: 'Orange' },
      { value: 'yellow', label: 'Yellow' },
      { value: 'purple', label: 'Purple' },
      { value: 'pink', label: 'Pink' },
      { value: 'cyan', label: 'Cyan' },
      { value: 'indigo', label: 'Indigo' },
      { value: 'teal', label: 'Teal' },
      { value: 'amber', label: 'Amber' },
      { value: 'lime', label: 'Lime' },
      { value: 'mint', label: 'Mint' },
      { value: 'violet', label: 'Violet' },
      { value: 'crimson', label: 'Crimson' },
      { value: 'bronze', label: 'Bronze' },
      { value: 'gold', label: 'Gold' },
      { value: 'tomato', label: 'Tomato' },
    ];

    const grayColorOptions = [
      { value: 'slate', label: 'Slate' },
      { value: 'gray', label: 'Gray' },
      { value: 'sand', label: 'Sand' },
      { value: 'mauve', label: 'Mauve' },
      { value: 'olive', label: 'Olive' },
      { value: 'sage', label: 'Sage' },
    ];

    const radiusOptions = [
      { value: 'none', label: 'None' },
      { value: 'small', label: 'Small' },
      { value: 'medium', label: 'Medium' },
      { value: 'large', label: 'Large' },
      { value: 'full', label: 'Full' },
    ];

    const panelBackgroundOptions = [
      { value: 'solid', label: 'Solid' },
      { value: 'translucent', label: 'Translucent' },
    ];

    // Use current theme values from context - single source of truth
    const currentAccentColor = preferences.accentColor;
    const currentGrayColor = preferences.grayColor;
    const currentRadius = preferences.radius;
    const currentPanelBackground = preferences.panelBackground;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <Text weight='medium'>Color Theme</Text>
            <Text size='3xsmall' color='secondary'>
              Choose between light, dark, or system theme
            </Text>
          </div>
          <div style={{ minWidth: 120 }}>
            <Select
              value={theme || 'system'}
              onValueChange={(value: string) => setTheme(value as ThemeMode)}
              options={colorThemeOptions}
            />
          </div>
        </div>

        {showInterfaceTheme && (
          <>
            <Divider />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <Text weight='medium'>Interface Theme</Text>
                <Text size='3xsmall' color='secondary'>
                  Choose between classic and modern interface styles
                </Text>
              </div>
              <div style={{ minWidth: 120 }}>
                <Select
                  value={interfaceTheme}
                  onValueChange={(value: string) =>
                    handleInterfaceThemeChange(value as InterfaceTheme)
                  }
                  options={interfaceThemeOptions}
                />
              </div>
            </div>
          </>
        )}

        <Divider />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <Text weight='medium'>Accent Color</Text>
            <Text size='3xsmall' color='secondary'>
              Primary accent color for UI elements
            </Text>
          </div>
          <div style={{ minWidth: 120 }}>
            <Select
              key={`accent-${currentAccentColor}`}
              value={currentAccentColor}
              onValueChange={(value: string) => updatePreferences({ accentColor: value })}
              options={accentColorOptions}
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <Text weight='medium'>Gray Color</Text>
            <Text size='3xsmall' color='secondary'>
              Neutral color palette
            </Text>
          </div>
          <div style={{ minWidth: 120 }}>
            <Select
              key={`gray-${currentGrayColor}`}
              value={currentGrayColor}
              onValueChange={(value: string) => updatePreferences({ grayColor: value })}
              options={grayColorOptions}
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <Text weight='medium'>Radius</Text>
            <Text size='3xsmall' color='secondary'>
              Border radius for UI elements
            </Text>
          </div>
          <div style={{ minWidth: 120 }}>
            <Select
              key={`radius-${currentRadius}`}
              value={currentRadius}
              onValueChange={(value: string) => updatePreferences({ radius: value })}
              options={radiusOptions}
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <Text weight='medium'>Panel Background</Text>
            <Text size='3xsmall' color='secondary'>
              Background style for panels
            </Text>
          </div>
          <div style={{ minWidth: 120 }}>
            <Select
              key={`panel-${currentPanelBackground}`}
              value={currentPanelBackground}
              onValueChange={(value: string) => updatePreferences({ panelBackground: value })}
              options={panelBackgroundOptions}
            />
          </div>
        </div>
      </div>
    );
  }

  return null;
}
