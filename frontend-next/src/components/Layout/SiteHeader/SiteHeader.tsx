'use client';

import clsx from 'clsx';
import {
  IconArrowLeft,
  IconArrowRight,
  IconLayoutSidebarLeftExpandFilled,
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import type { FC, ReactNode } from 'react';
import { Breadcrumbs } from '@/components/Shared/Breadcrumbs';
import { Button, CardHeader, Divider, Kbd, Tooltip, VisuallyHidden } from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsHeaderVisible } from '@/store/selectors/layoutSelectors';
import { selectIsSidebarOpen } from '@/store/selectors/sidebarSelectors';
import { toggleSidebar } from '@/store/slices/sidebarSlice';

interface SiteHeaderProps {
  breadcrumbs?: ReactNode;
  userMenu?: ReactNode;
  forceVisible?: boolean;
  variant?: 'default' | 'compact';
}

export const SiteHeader: FC<SiteHeaderProps> = ({
  breadcrumbs,
  userMenu,
  forceVisible = false,
  variant = 'default',
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isSidebarOpen = useAppSelector(selectIsSidebarOpen);
  const isHeaderVisible = useAppSelector(selectIsHeaderVisible);
  const onToggleSidebar = () => dispatch(toggleSidebar());

  const isVisible = isHeaderVisible || forceVisible;
  if (!isVisible) {
    return null;
  }

  return (
    <CardHeader
      className={clsx(
        'app-layout__header site-header',
        variant === 'compact' && 'site-header--compact',
      )}
    >
      <div className='site-header__left'>
        {!isSidebarOpen && (
          <>
            <Tooltip
              content={
                <>
                  Toggle sidebar <Kbd size='small' hotkey='CTRL+B' />{' '}
                </>
              }
            >
              <Button
                variant='text'
                color='secondary'
                size='small'
                isIconOnly
                onClick={onToggleSidebar}
                className='sidebar-header__open-btn'
              >
                <IconLayoutSidebarLeftExpandFilled style={{ fontSize: 20 }} />
              </Button>
            </Tooltip>
            <Divider size='small' orientation='vertical' mr='2' />
          </>
        )}

        <VisuallyHidden>
          <Button
            variant='text'
            size='small'
            isIconOnly
            onClick={() => router.back()}
            aria-label='Back'
          >
            <IconArrowLeft />
          </Button>
          <Button
            variant='text'
            size='small'
            isIconOnly
            onClick={() => router.forward()}
            aria-label='Forward'
          >
            <IconArrowRight />
          </Button>
          <Divider size='small' orientation='vertical' mx='2' />
        </VisuallyHidden>

        <div className='site-header__breadcrumbs'>{breadcrumbs || <Breadcrumbs />}</div>
      </div>
      <div className='site-header__right'>{userMenu}</div>
    </CardHeader>
  );
};
