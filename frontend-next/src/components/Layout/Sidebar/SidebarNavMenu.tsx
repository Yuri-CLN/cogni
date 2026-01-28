'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SidebarMenuItem } from './SidebarMenuItem';
import { Text } from '@/components/ui';
import { buildMainMenu } from '@/constants/mainMenu';
import { filterMenuItemsByPermissions } from '@/permissions';
import { useAppSelector } from '@/store/hooks';
import { selectIsSwitchingOrganization } from '@/store/selectors/organizationsSelectors';
import { selectPermissions } from '@/store/selectors/userSelectors';

const menuAnimation = {
  container: {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.04,
        delayChildren: 0.03,
      },
    },
  },
  item: {
    hidden: { opacity: 0, x: -6 },
    show: {
      opacity: 1,
      x: 0,
      transition: { type: 'spring', stiffness: 500, damping: 40 },
    },
  },
} as const;

const skeletonAnimation = {
  item: {
    hidden: { opacity: 0, x: -6 },
    show: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.18, ease: 'easeOut' },
    },
  },
} as const;

export function SidebarNavMenu() {
  const pathname = usePathname();
  const permissions = useAppSelector(selectPermissions);
  const isSwitchingOrganization = useAppSelector(selectIsSwitchingOrganization);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const menuItems = buildMainMenu();
  const showSkeleton = isMounted && (isSwitchingOrganization || !permissions);
  // Prevent hydration mismatch by rendering all items on server, filtering on client after mount
  const filteredByPermissions = isMounted
    ? filterMenuItemsByPermissions(menuItems, permissions)
    : menuItems;

  return (
    <nav className='sidebar-nav-menu' suppressHydrationWarning>
      <Text pl='2' mt='2' mb='2' color='gray' size='2xsmall' className='sidebar-nav-menu__label'>
        Main Menu
      </Text>

      <AnimatePresence mode='wait' initial={false}>
        {showSkeleton ? (
          <motion.div
            key='menu-skeleton'
            className='sidebar-nav-menu__skeleton'
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
          >
            {/* First skeleton item should be visible immediately */}
            <div className='sidebar-nav-menu__skeleton-item' aria-hidden='true'>
              <div className='sidebar-nav-menu__skeleton-icon' />
              <div className='sidebar-nav-menu__skeleton-text' />
            </div>

            {/* Remaining skeleton items fade in sequentially */}
            {Array.from({ length: 3 }).map((_, idx) => (
              <motion.div
                key={idx}
                variants={skeletonAnimation.item}
                initial='hidden'
                animate='show'
                transition={{ delay: (idx + 1) * 0.14, duration: 0.26, ease: 'easeOut' }}
                className='sidebar-nav-menu__skeleton-item'
                aria-hidden='true'
              >
                <div className='sidebar-nav-menu__skeleton-icon' />
                <div className='sidebar-nav-menu__skeleton-text' />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key='menu-items'
            variants={menuAnimation.container}
            initial='hidden'
            animate='show'
            className='sidebar-nav-menu__items'
          >
            {filteredByPermissions.map((item) => {
              const isRoot = item.path === '/';
              // Only check active state after mount to prevent hydration mismatch
              let active = false;
              if (isMounted) {
                if (isRoot) {
                  active = pathname === '/';
                } else {
                  // Check exact match first
                  if (pathname === item.path) {
                    active = true;
                  } else if (pathname.startsWith(item.path + '/')) {
                    // Check if there's a more specific menu item that matches the current pathname exactly
                    const hasExactMatch = filteredByPermissions.some(
                      (otherItem) => otherItem.path !== item.path && pathname === otherItem.path
                    );
                    // Only activate if no exact match exists for another menu item
                    active = !hasExactMatch;
                  }
                }
              }

              return (
                <motion.div key={item.path} variants={menuAnimation.item}>
                  <SidebarMenuItem
                    label={item.label}
                    href={item.path}
                    icon={item.icon}
                    active={active}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
