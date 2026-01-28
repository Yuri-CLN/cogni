'use client';

import { Flex, Separator } from '@radix-ui/themes';
import { IconHelpCircle, IconLogout2, IconSettings } from '@tabler/icons-react';
import { usePathname } from 'next/navigation';
import { SidebarMenuItem } from './SidebarMenuItem';
import { ROUTES } from '@/constants/routes';
import { useZendeskAuth } from '@/hooks/useZendeskAuth';
import { logout, redirectToLogin } from '@/services/logout.service';
import { useAppSelector } from '@/store/hooks';
import { selectIsHeaderVisible } from '@/store/selectors/layoutSelectors';

export function BottomMenu() {
  const pathname = usePathname();
  const { handleZendeskAuth, ZendeskForm } = useZendeskAuth();
  const isHeaderVisible = useAppSelector(selectIsHeaderVisible);

  const handleLogout = async () => {
    await logout();
    redirectToLogin();
  };

  const handleSupportClick = async () => {
    await handleZendeskAuth();
  };

  return (
    <>
      <ZendeskForm />
      <Flex direction='column' gap='1' align='stretch' style={{ width: '100%', marginLeft: '8px' }}>
        {/*<div style={{display: 'none'}}>*/}
        {/*  <SidebarMenuItem*/}
        {/*    icon={Database}*/}
        {/*    label="Data Manager"*/}
        {/*    href={ROUTES.DATA_MANAGER}*/}
        {/*    active={pathname === ROUTES.DATA_MANAGER || pathname.startsWith(ROUTES.DATA_MANAGER + '/')}*/}
        {/*    endIcon={<DataManagerPopover/>}*/}
        {/*  />*/}
        {/*</div>*/}

        {isHeaderVisible && (
          <>
            <SidebarMenuItem
              icon={IconHelpCircle}
              label='Support'
              onClick={() => {
                void handleSupportClick();
              }}
            />
            <Separator size='4' my='2' />
            <div style={{ display: 'none' }}>
              <SidebarMenuItem
                icon={IconSettings}
                label='Settings'
                href={ROUTES.SETTINGS}
                active={pathname === ROUTES.SETTINGS || pathname.startsWith(ROUTES.SETTINGS + '/')}
              />
            </div>
            <SidebarMenuItem
              icon={IconLogout2}
              label='Logout'
              onClick={() => {
                void handleLogout();
              }}
            />
          </>
        )}
      </Flex>
    </>
  );
}
