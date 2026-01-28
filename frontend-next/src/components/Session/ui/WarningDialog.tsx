'use client';

import React, { type FC } from 'react';
import { useSession } from '../SessionProvider';
import SessionTimer from './SessionTimer';
import {
  Button,
  CardContent,
  CardHeader,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  Divider,
  Flex,
  Text,
  VisuallyHidden,
} from '@/components/ui';

const WarningDialog: FC = () => {
  const { continueSession, handleLogout } = useSession();

  return (
    <DialogRoot open>
      <DialogContent
        size='small'
        style={{ maxWidth: 460 }}
        onPointerDownOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => event.preventDefault()}
      >
        <DialogBody>
          <VisuallyHidden>
            <DialogHeader
              title='Session Timeout'
              subtitle='Your online session will expire soon.'
            />
          </VisuallyHidden>
          <CardHeader
            size='large'
            cardTitle='Session Expired'
            description='Your online session will expire in:'
            titleProps={{
              style: { textAlign: 'center', alignSelf: 'center', fontSize: 'var(--font-size-6)' },
            }}
            descriptionProps={{ size: 'xsmall' }}
            style={{ textAlign: 'center' }}
          />
          <CardContent>
            <Flex direction='column' align='center' gap='4'>
              <SessionTimer />

              <Text size='2xsmall' color='secondary' align='center'>
                Please click &quot;Continue&quot; to keep working <br /> or click &quot;Log
                Off&quot; to end your session now.
              </Text>
            </Flex>
          </CardContent>
        </DialogBody>

        <DialogFooter
          style={{ flexDirection: 'column', borderTop: 'none', marginTop: 'var(--space-4)' }}
        >
          <Flex gap='3' style={{ width: '100%' }}>
            <Button
              type='button'
              size='medium'
              variant='outlined'
              onClick={() => {
                void handleLogout();
              }}
              style={{ flex: 1 }}
            >
              Log Off
            </Button>
            <Button
              type='button'
              size='medium'
              color='secondary'
              variant='contained'
              onClick={continueSession}
              style={{ flex: 1 }}
            >
              Continue
            </Button>
          </Flex>

          <Divider />

          <Text size='3xsmall' color='secondary' align='center'>
            For security reasons, sessions expire after a period of inactivity. <br />
            Logging back in will restore your work progress.
          </Text>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};

export default WarningDialog;
