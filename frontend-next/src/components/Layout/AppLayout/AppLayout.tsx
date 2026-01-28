'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { cloneElement, type FC, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Sidebar, SiteHeader } from '@/components/Layout';
import { UserMenu } from '@/components/Shared';
import { Card, ScrollArea } from '@/components/ui';
import { logout, redirectToLogin } from '@/services/logout.service';
import { useAppSelector } from '@/store/hooks';
import {
  selectIsHeaderVisible,
  selectIsScrollAreaEnabled,
} from '@/store/selectors/layoutSelectors';
import { selectIsSidebarOpen } from '@/store/selectors/sidebarSelectors';
import { selectUser } from '@/store/selectors/userSelectors';
import type { User } from '@/types/AppData';

const MotionCard = motion(Card);

interface IAppLayoutProps {
  modules: string[];
  sidebar?: ReactNode;
  children: ReactNode;
}

export const AppLayout: FC<IAppLayoutProps> = ({ modules, sidebar, children }) => {
  const userFromStore = useAppSelector(selectUser);
  const router = useRouter();
  const isHeaderVisible = useAppSelector(selectIsHeaderVisible);
  const isScrollAreaEnabled = useAppSelector(selectIsScrollAreaEnabled);
  const isSidebarOpen = useAppSelector(selectIsSidebarOpen);
  const isCompactNavbarVisible = !isHeaderVisible && !isSidebarOpen;
  const shouldRenderHeader = isHeaderVisible || isCompactNavbarVisible;

  // Single source of truth: Redux user state is hydrated by OrgUserInitializer.
  const user = userFromStore || null;

  const handleLogout = async () => {
    await logout();
    redirectToLogin();
  };

  const handleNavigate = (href: string) => {
    router.push(href);
  };

  // Use provided sidebar or create default one
  // If sidebar is provided and it's a Sidebar component, ensure it has required props
  let sidebarComponent: ReactNode;
  if (sidebar) {
    // Check if sidebar is a Sidebar component and inject missing props
    if (isValidElement(sidebar) && sidebar.type === Sidebar) {
      const sidebarElement = sidebar as ReactElement<{
        user?: User | null;
        onLogout?: () => void;
        modules?: string[];
      }>;
      sidebarComponent = cloneElement(sidebarElement, {
        user: sidebarElement.props.user ?? user,
        onLogout: sidebarElement.props.onLogout ?? (() => void handleLogout()),
        modules: sidebarElement.props.modules ?? modules,
      });
    } else {
      sidebarComponent = sidebar;
    }
  } else {
    sidebarComponent = (
      <Sidebar user={user} modules={modules} onLogout={() => void handleLogout()} />
    );
  }

  return (
    <div className='app-layout'>
      <motion.div
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.2 }}
        style={{ height: '100%' }}
      >
        {sidebarComponent}
      </motion.div>
      <MotionCard
        size='small'
        variant='classic'
        // disablePadding
        className='app-layout__main'
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.4 }}
      >
        {shouldRenderHeader && (
          <SiteHeader
            forceVisible={isCompactNavbarVisible}
            variant={isCompactNavbarVisible ? 'compact' : 'default'}
            userMenu={
              <UserMenu
                user={user}
                modules={modules}
                onNavigate={handleNavigate}
                onLogout={() => void handleLogout()}
              />
            }
          />
        )}
        {isScrollAreaEnabled ? (
          <ScrollArea className='app-layout__main-scroll' type='hover'>
            <div className='app-layout__content'>{children}</div>
          </ScrollArea>
        ) : (
          <div className='app-layout__content'>{children}</div>
        )}
      </MotionCard>
    </div>
  );
};
