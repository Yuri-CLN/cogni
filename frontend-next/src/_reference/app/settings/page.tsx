'use client';

import { ThemeToggle } from '@/components/Layout/ThemeToggle/ThemeToggle';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Divider,
  Flex,
  Heading,
  PageHeader,
  Switch,
  Text,
} from '@/components/ui';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectIsHeaderVisible } from '@/store/selectors/layoutSelectors';
import { selectUser } from '@/store/selectors/userSelectors';
import { setHeaderVisible } from '@/store/slices/layoutSlice';

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const isHeaderVisible = useAppSelector(selectIsHeaderVisible);
  const isCompactLayout = !isHeaderVisible;

  return (
    <Container py='8'>
      <PageHeader title='Personal Settings' size='large' />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>
              <Heading as='h2' size='medium'>
                Preferences
              </Heading>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <ThemeToggle variant='settings' showSystem={true} showInterfaceTheme={true} />
              <Divider />
              <Flex
                direction='column'
                gap='2'
                style={{
                  padding: 'var(--space-2)',
                  borderRadius: 'var(--radius-2)',
                  background: 'var(--gray-a2)',
                }}
              >
                <Flex justify='between' align='center' style={{ width: '100%' }}>
                  <div>
                    <Text weight='medium' size='small'>
                      Layout Style
                    </Text>
                    <Text size='3xsmall' color='secondary'>
                      {isCompactLayout
                        ? 'Compact layout without header'
                        : 'Classic layout with header'}
                    </Text>
                  </div>
                  <Switch
                    checked={isCompactLayout}
                    onCheckedChange={(checked) => dispatch(setHeaderVisible(!checked))}
                    aria-label='Toggle compact layout'
                  />
                </Flex>
              </Flex>
            </div>
          </CardContent>
        </Card>

        {/* Account Information */}
        {user && (
          <Card>
            <CardHeader>
              <CardTitle>
                <Heading as='h2' size='medium'>
                  Account Information
                </Heading>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text weight='medium'>User ID:</Text>
                  <Text color='secondary'>{user.id}</Text>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text weight='medium'>Email:</Text>
                  <Text color='secondary'>{user.email}</Text>
                </div>
                {user.account?.role && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text weight='medium'>Role:</Text>
                    <Text color='secondary'>{user.account.role.name}</Text>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Container>
  );
}
