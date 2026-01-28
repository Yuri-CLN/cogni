'use client';

import { Flex } from '@radix-ui/themes';
import React from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { SidebarFooter } from './SidebarFooter';
import { SidebarHeader } from './SidebarHeader';
import { SidebarNavMenu } from './SidebarNavMenu';
import { CommandCenterButton } from '@/components/Layout';
import { ScrollArea } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsSidebarOpen } from '@/store/selectors/sidebarSelectors';
import { toggleSidebar } from '@/store/slices/sidebarSlice';
import type { User } from '@/types/AppData';

interface SidebarProps {
  user: User | null;
  onLogout?: () => void;
  modules: string[];
}

export function Sidebar({ user, onLogout, modules }: SidebarProps) {
  const dispatch = useAppDispatch();
  const isSidebarOpen = useAppSelector(selectIsSidebarOpen);
  const onToggleSidebar = () => dispatch(toggleSidebar());

  // Toggle sidebar with ctrl+b key
  useHotkeys('ctrl+b', onToggleSidebar, { enableOnFormTags: true }, [onToggleSidebar]);

  return (
    <aside
      className='sidebar'
      style={{
        width: isSidebarOpen ? 'var(--sidebar-width, 256px)' : 'var(--app-layout-padding)',
        transition: 'width 0.3s cubic-bezier(.4,0,.2,1)',
        overflow: 'hidden',
        position: 'relative',
        height: '100%',
      }}
    >
      <div
        className='sidebar__content'
        style={{
          width: 'var(--sidebar-width, 256px)',
          opacity: isSidebarOpen ? 1 : 0,
          pointerEvents: isSidebarOpen ? 'auto' : 'none',
          transition: 'opacity 0.2s cubic-bezier(.4,0,.2,1)',
          height: '100%',
          overflow: 'hidden',
        }}
      >
        <ScrollArea className='sidebar__content-scroll' style={{ height: '100%' }}>
          <Flex direction='column' className='sidebar-wrapper'>
            <SidebarHeader />
            <CommandCenterButton />
            <SidebarNavMenu />
            <div style={{ flex: 1, display: 'block' }} />
            <SidebarFooter user={user} onLogout={onLogout} modules={modules} />
          </Flex>
        </ScrollArea>
      </div>
    </aside>
  );
}
