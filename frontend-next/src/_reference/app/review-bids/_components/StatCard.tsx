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

interface IStatCardProps {
  icon: ReactNode;
  label: string;
  value: number | string;
  iconColor: IconBoxColor;
  total?: number;
}

export const StatCard: FC<IStatCardProps> = ({ icon, label, value, iconColor, total }) => {
  const isNumeric = typeof value === 'number';
  const showTotalFormat = isNumeric && total !== undefined && total !== null;

  return (
    <Card size='xsmall' variant='contained' color='secondary'>
      <CardHeader
        align='center'
        endSlot={
          <IconBox
            color={iconColor}
            size='medium'
            style={
              {
                // position: 'absolute',
                // right: 'calc(0.5 * var(--card-padding))',
                // top: 'calc(0.5 * var(--card-padding))',
              }
            }
          >
            {icon}
          </IconBox>
        }
        cardTitle={
          <Text as='span' size='3xsmall' color='textSecondary'>
            {label}
          </Text>
        }
        tagline={
          <Text as={Flex} size='small' color='textPrimary' weight='bold' mb='-4' gap='1'>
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
