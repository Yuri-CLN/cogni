'use client';

import { Flex } from '@radix-ui/themes';
import * as React from 'react';

import { BottomMenu } from './BottomMenu';
import { Copyright } from './Copyright';
import { UserMenu } from '@/components/Shared';
import { useAppSelector } from '@/store/hooks';
import { selectIsHeaderVisible } from '@/store/selectors/layoutSelectors';
import type { User } from '@/types/AppData';

interface SidebarFooterProps {
  user: User | null;
  onLogout?: () => void;
  modules?: string[];
}

export function SidebarFooter({ user, onLogout, modules }: SidebarFooterProps) {
  const isHeaderVisible = useAppSelector(selectIsHeaderVisible);

  return (
    <Flex
      direction='column'
      align='center'
      justify='start'
      gap='1'
      style={{ width: '100%', padding: '8px 0' }}
    >
      <BottomMenu />
      {!isHeaderVisible && (
        <UserMenu user={user} modules={modules} onLogout={onLogout} variant='sidebar' />
      )}
      <Copyright />
    </Flex>
  );
}
