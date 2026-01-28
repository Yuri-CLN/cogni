'use client';

import { useSession } from '../SessionProvider';
import { WARNING_DURATION } from '../constants';
import { Flex, ProgressCircle, Text } from '@/components/ui';

const formatTime = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const SessionTimer = () => {
  const { remainingSeconds } = useSession();
  const maxSeconds = Math.max(1, Math.round(WARNING_DURATION / 1000));
  const safeRemaining = Math.min(maxSeconds, Math.max(remainingSeconds, 0));
  const color = safeRemaining <= 60 ? 'error' : 'warning';

  return (
    <Flex justify='center' align='center' mt='2'>
      <ProgressCircle
        value={safeRemaining}
        max={maxSeconds}
        color={color}
        animate={false}
        style={{ fontSize: '10rem' }}
      >
        <Text as='span' size='2xlarge' color='default'>
          {formatTime(safeRemaining)}
        </Text>
      </ProgressCircle>
    </Flex>
  );
};

export default SessionTimer;
