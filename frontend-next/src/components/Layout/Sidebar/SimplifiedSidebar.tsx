'use client';

import { motion } from 'framer-motion';
import { IconLayoutSidebarLeftExpand } from '@tabler/icons-react';
import { Button, Kbd, Tooltip } from '@/components/ui';
import { useAppDispatch } from '@/store/hooks';
import { toggleSidebar } from '@/store/slices/sidebarSlice';

/**
 * SimplifiedSidebar - Minimal sidebar shown when header is hidden and sidebar is closed.
 * Provides a button to reopen the sidebar.
 * Positioned absolutely in the top-left corner.
 */
export function SimplifiedSidebar() {
  const dispatch = useAppDispatch();
  const onToggleSidebar = () => dispatch(toggleSidebar());

  return (
    <motion.div
      className='simplified-sidebar'
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <Tooltip
        content={
          <>
            {' '}
            Toggle sidebar <Kbd size='small' hotkey='CTRL+B' />{' '}
          </>
        }
      >
        <Button
          variant='text'
          size='small'
          isIconOnly
          onClick={onToggleSidebar}
          className='simplified-sidebar__button'
          aria-label='Open sidebar'
        >
          <IconLayoutSidebarLeftExpand />
        </Button>
      </Tooltip>
    </motion.div>
  );
}




