'use client';

import type { FC, ReactNode } from 'react';
import {
  Card,
  CardHeader,
  Flex,
  IconBox,
  type IconBoxColor,
  NumberFlow,
  Text,
} from '@/components/ui';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number | string;
  iconColor: IconBoxColor;
  total?: number;
}

export const StatCard: FC<StatCardProps> = ({ icon, label, value, iconColor, total }) => {
  const isNumeric = typeof value === 'number';
  const showTotalFormat = isNumeric && total !== undefined && total !== null;

  return (
    <Card size='xsmall' variant='contained' color='secondary' className='project-overview__stat-card'>
      <CardHeader
        align='center'
        endSlot={
          <IconBox color={iconColor} size='medium' className='project-overview__stat-card-icon'>
            {icon}
          </IconBox>
        }
        cardTitle={
          <Text as='span' size='3xsmall' color='textSecondary' className='project-overview__stat-card-label'>
            {label}
          </Text>
        }
        tagline={
          <Text
            as={Flex}
            size='small'
            color='textPrimary'
            weight='bold'
            mb='-4'
            gap='1'
            className='project-overview__stat-card-value'
          >
            {showTotalFormat ? (
              <>
                <NumberFlow number={value} inView />{' '}
                <span style={{ fontSize: '0.6em', fontWeight: 'normal' }}> of {total}</span>
              </>
            ) : isNumeric ? (
              <NumberFlow number={value} inView />
            ) : (
              value
            )}
          </Text>
        }
      />
    </Card>
  );
};
