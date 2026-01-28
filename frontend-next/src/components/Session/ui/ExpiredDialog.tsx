'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { IconInfoCircle, IconLockOpen, IconLogout2 } from '@tabler/icons-react';
import { useMutation } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useSession } from '../SessionProvider';
import {
  Button,
  CardContent,
  CardHeader,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  Flex,
  IconBox,
  Text,
  TextField,
  VisuallyHidden,
} from '@/components/ui';
import { login } from '@/services/auth.service';
import { logout } from '@/services/logout.service';

const ExpiredDialog = () => {
  const { handleLogin, handleLogout } = useSession();

  useEffect(() => {
    logout();
  }, []);

  const formId = 'expired-session-form';

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: { email: '', password: '' },
    resolver: zodResolver(
      z.object({
        email: z.string().email('Invalid email').min(1, 'Required'),
        password: z.string().min(6, 'Min 6 characters').min(1, 'Required'),
      }),
    ),
  });

  const {
    mutate: loginMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: login,
    onSuccess: () => {
      reset();
      handleLogin();
    },
  });

  return (
    <DialogRoot open>
      <DialogContent
        style={{ maxWidth: '460px' }}
        size='large'
        // style={{ maxWidth: 460 }}
        onPointerDownOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => event.preventDefault()}
      >
        <DialogBody>
          <VisuallyHidden>
            <DialogHeader title='Session Expired' subtitle='Please log in again to continue.' />
          </VisuallyHidden>

          <CardHeader
            startSlot={
              <IconBox size='medium' color='error'>
                <IconLockOpen style={{ fontSize: 'var(--font-size-6)' }} />
              </IconBox>
            }
          />
          <CardHeader
            cardTitle='Session Expired'
            description='Please log in again to continue.'
            descriptionProps={{ size: '2xsmall' }}
          />
          <CardContent mt='2' style={{ paddingTop: 'var(--spacing-6) !important' }}>
            <form
              id={formId}
              onSubmit={(e) => {
                void handleSubmit((data) => loginMutation(data))(e);
              }}
            >
              <Flex direction='column' gap='3'>
                <Controller
                  name='email'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      type='email'
                      label='Email'
                      placeholder='Email address'
                      size='medium'
                      variant='outlined'
                      error={!!errors.email}
                      errorMessage={
                        errors.email?.message ? String(errors.email.message) : undefined
                      }
                      {...field}
                    />
                  )}
                />

                <Controller
                  name='password'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      type='password'
                      label='Password'
                      placeholder='Password'
                      size='medium'
                      variant='outlined'
                      error={!!errors.password}
                      errorMessage={
                        errors.password?.message ? String(errors.password.message) : undefined
                      }
                      {...field}
                    />
                  )}
                />

                {error && (
                  <Text size='small' color='error' align='center'>
                    {error.message || 'Invalid credentials'}
                  </Text>
                )}
              </Flex>
            </form>
          </CardContent>
        </DialogBody>

        <DialogFooter
          style={{
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 'var(--space-5)',
          }}
        >
          <Flex gap='3' style={{ width: '100%' }}>
            <Button
              type='button'
              variant='outlined'
              size='medium'
              onClick={() => {
                void handleLogout();
              }}
              startIcon={<IconLogout2 />}
              style={{ flex: 1 }}
            >
              Logout
            </Button>
            <Button
              type='submit'
              form={formId}
              variant='contained'
              color='secondary'
              size='medium'
              loading={isPending}
              disabled={isPending}
              style={{ flex: 1 }}
            >
              Unlock
            </Button>
          </Flex>

          <Text
            size='3xsmall'
            color='secondary'
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              display: 'flex',
              gap: 'var(--space-2)',
            }}
          >
            <IconInfoCircle /> For your security, sessions expire after inactivity.
          </Text>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};

export default ExpiredDialog;
