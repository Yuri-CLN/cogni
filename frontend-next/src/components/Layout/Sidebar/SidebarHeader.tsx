'use client';

import Link from 'next/link';
import { OrganizationSwitcher } from './OrganizationSwitcher';
import { SidebarLogo } from './SidebarLogo';
import { Button } from '@/components/ui';
import { useAppDispatch } from '@/store/hooks';
import { setSidebarOpen } from '@/store/slices/sidebarSlice';

const SidebarHideIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width='16'
    height='16'
    viewBox='0 0 16 16'
    fill='none'
    xmlns='http://www.w3.org/2000/svg'
    {...props}
  >
    <rect
      x='1'
      y='1'
      width='14'
      height='14'
      rx='2'
      stroke='currentColor'
      strokeWidth='1.5'
      fill='none'
    />
    <rect x='1' y='1' width='5' height='14' fill='currentColor' />
  </svg>
);

export const SidebarHeader = () => {
  const dispatch = useAppDispatch();

  const handleHideSidebar = () => {
    dispatch(setSidebarOpen(false));
  };

  return (
    <>
      <div className='sidebar-header'>
        <Button asChild size='small' className='sidebar-header__logo-btn'>
          <Link href='/' tabIndex={0} aria-label='Go to home page'>
            <SidebarLogo />
          </Link>
        </Button>
        <Button
          variant='text'
          size='small'
          isIconOnly
          onClick={handleHideSidebar}
          className='sidebar-header__close-btn'
          aria-label='Hide sidebar'
        >
          <SidebarHideIcon />
        </Button>
      </div>
      <OrganizationSwitcher />
    </>
  );
};
