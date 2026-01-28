'use client';

import { Flex, HoverCard, Text } from '@radix-ui/themes';
import { IconShieldCheck } from '@tabler/icons-react';
import * as React from 'react';
import { type FC } from 'react';
import { DEFAULT_REGION, type RegionCode, regionInfo } from '@/constants/regions';

export const RegionIndicator: FC = () => {
  const [regionCode, setRegionCode] = React.useState<RegionCode | null>(null);
  React.useEffect(() => {
    // Read from client-side only to avoid hydration mismatch
    const code = (process.env.NEXT_PUBLIC_REGION_CODE as RegionCode) || DEFAULT_REGION;
    setRegionCode(code);
  }, []);
  const region = regionCode ? regionInfo[regionCode] : null;

  if (!region) {
    // skeleton placeholder
    return (
      <Text size='1' color='gray' highContrast style={{ marginLeft: 4, opacity: 0.7 }}>
        ...
      </Text>
    );
  }

  return (
    <HoverCard.Root>
      <HoverCard.Trigger>
        <Text
          size='2'
          as='span'
          style={{
            marginLeft: 4,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            borderRadius: 6,
            background: 'var(--gray-a2)',
            padding: '0 8px',
            cursor: 'pointer',
            lineHeight: 'inherit',
          }}
        >
          <span style={{ fontSize: '1.25em', lineHeight: 1 }}>{region.flag}</span>{' '}
          {region.shortCode}
        </Text>
      </HoverCard.Trigger>
      <HoverCard.Content size='1'>
        <Flex direction='column' gap='2' pr='4'>
          <Text
            size='1'
            color='gray'
            as='span'
            style={{ display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <IconShieldCheck /> Instance Location
          </Text>
          <Text size='2' color='gray'>
            <strong>{region.label}</strong> ({region.city}, {region.country})
          </Text>
        </Flex>
      </HoverCard.Content>
    </HoverCard.Root>
  );
};

export default RegionIndicator;
