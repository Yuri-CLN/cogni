'use client';

import { useEffect, useState } from 'react';
import { RegionIndicator } from '@/components/RegionIndicator';
import { Text } from '@/components/ui';

export function Copyright() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Version is always taken from NEXT_PUBLIC_APP_VERSION, otherwise "dev"
  const version = process.env.NEXT_PUBLIC_APP_VERSION || 'dev';
  const currentYear = new Date().getFullYear();

  return (
    <div className='copyright'>
      <div className='copyright-text' style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Text size='2xsmall' color='gray'>
          &copy; {currentYear} Cliniphai
        </Text>
        {mounted && <RegionIndicator />}
      </div>
      <Text
        size='3xsmall'
        style={{
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxWidth: '200px',
          display: 'inline-block',
          verticalAlign: 'middle',
        }}
      >
        {`v ${version}`}
        <Text size='3xsmall' as='span' color='red' ml='2'>
          Beta
        </Text>
      </Text>
    </div>
  );
}
