'use client';

import clsx from 'clsx';
import Image from 'next/image';
import React from 'react';

interface AvatarCellProps {
  value?: unknown;
  src?: string;
  alt?: string;
  size?: 'small' | 'medium' | 'large';
  render?: () => React.ReactNode;
}

function AvatarCell({ value, src, alt, size = 'medium', render }: AvatarCellProps) {
  if (render) {
    return <>{render()}</>;
  }

  const displayValue =
    typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint'
      ? String(value)
      : '';

  return (
    <div className={clsx('data-cell__avatar', `data-cell__avatar_size--${size}`)}>
      {src ? (
        <Image
          src={src}
          alt={alt || displayValue}
          className='data-cell__avatar-image'
          width={size === 'small' ? 24 : size === 'large' ? 48 : 32}
          height={size === 'small' ? 24 : size === 'large' ? 48 : 32}
        />
      ) : (
        <div className='data-cell__avatar-placeholder'>
          {(displayValue.charAt(0) || '—').toUpperCase()}
        </div>
      )}
    </div>
  );
}

export default AvatarCell;
