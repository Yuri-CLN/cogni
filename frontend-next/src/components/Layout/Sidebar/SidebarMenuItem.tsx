import clsx from 'clsx';
import { IconHelpCircle } from '@tabler/icons-react';
import Link from 'next/link';
import * as React from 'react';

export interface SidebarMenuItemProps {
  icon?: React.ElementType;
  label: React.ReactNode;
  active?: boolean;
  href?: string;
  onClick?: () => void;
  endIcon?: React.ReactNode;
}

export function SidebarMenuItem({
  icon,
  label,
  active = false,
  href,
  onClick,
  endIcon,
}: SidebarMenuItemProps) {
  const Icon = icon || IconHelpCircle;
  const classes = clsx('main-menu-link', 'hover-effect', { active });

  if (href) {
    return (
      <Link href={href} className={classes} suppressHydrationWarning>
        <Icon />
        <span>{label}</span>
        {endIcon && (
          <span
            style={{ marginLeft: 'auto' }}
            onPointerDown={(e) => {
              e.stopPropagation();
            }}
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
          >
            {endIcon}
          </span>
        )}
      </Link>
    );
  }
  return (
    <div className={classes} tabIndex={0} onClick={onClick}>
      <Icon />
      <span>{label}</span>
      {endIcon && (
        <span style={{ marginLeft: 'auto' }} onClick={(e) => e.stopPropagation()}>
          {endIcon}
        </span>
      )}
    </div>
  );
}
