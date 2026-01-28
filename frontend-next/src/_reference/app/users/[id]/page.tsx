'use client';

import { IconArrowLeft, IconCamera, IconDeviceFloppy } from '@tabler/icons-react';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import {
  Avatar,
  Button,
  Callout,
  Card,
  CardContent,
  CardHeader,
  ConfigMultiSelect,
  ConfigSelect,
  Container,
  DataCell,
  DataList,
  EmptyContent,
  Flex,
  Grid,
  Hint,
  MultiSelect,
  Spinner,
  Switch,
  Text,
  TextField,
} from '@/components/ui';
import type { DataListItemRegular } from '@/components/ui/DataList/DataList';
import { ROUTES } from '@/constants/routes';
import { useAppData } from '@/context/AppDataContext';
import { useAccess } from '@/hooks';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useRouteGuard } from '@/hooks/useRouteGuard';
import { ACCESS_KEYS } from '@/permissions';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import type { User as UserType } from '@/types/AppData';

export default function UserDetailPage() {
  useRouteGuard(ROUTES.USERS);

  const router = useRouter();
  const params = useParams();
  const { users, getUsers, nLocales } = useAppData();
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const { canManage } = useAccess(ACCESS_KEYS.USERS);
  const [user, setUser] = useState<UserType | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    roles: [] as string[],
    languages: [] as string[],
    organizationRole: '',
    access_to_athena: true,
    photo_url: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const userId = params.id as string;

  // Set dynamic page title
  usePageTitle({
    dynamicTitle: user?.name || null,
    title: 'Users',
  });

  useEffect(() => {
    if (users.length === 0) {
      getUsers();
    }
  }, [users.length, getUsers]);

  // Locales are loaded by AppDataContext - no need to fetch here

  useEffect(() => {
    if (users.length > 0 && userId) {
      const foundUser = users.find((u) => u.id?.toString() === userId);
      setUser(foundUser || null);

      // Populate form data when user is found
      if (foundUser) {
        // Get languages from multiple sources
        const userLanguages = foundUser.languages || foundUser.details?.languages || [];

        // Get organization role from athena_roles for current org
        const currentOrgId = currentOrganization?.id;
        const orgRole =
          currentOrgId && foundUser.athena_roles ? foundUser.athena_roles[currentOrgId] || '' : '';

        setFormData({
          name: foundUser.name || '',
          email: foundUser.email || '',
          roles: foundUser.hc_roles || [],
          languages: userLanguages,
          organizationRole: orgRole,
          access_to_athena: foundUser.access_to_athena !== false,
          photo_url: foundUser.photo_url || '',
        });
      }
    }
  }, [users, userId, currentOrganization?.id]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getUserIdNumber = (id: string | number): number | null => {
    const n = typeof id === 'number' ? id : Number(id);
    return Number.isFinite(n) ? n : null;
  };

  const submitUpdate = async () => {
    if (!validateForm() || !user) {
      return;
    }

    const userIdNumber = getUserIdNumber(user.id);
    if (!userIdNumber) {
      setErrors({ submit: 'Invalid user id. Please refresh the page.' });
      return;
    }

    setIsLoading(true);

    try {
      // Build athena_roles update - always send if organization exists
      // Send empty string to clear the role, or the actual value to set it
      const athenaRolesUpdate: Record<string, string> = {};
      if (currentOrganization?.id) {
        athenaRolesUpdate[String(currentOrganization.id)] = formData.organizationRole || '';
      }

      // Only send fields that the backend expects (partial update payload)
      const updatedUserPayload: Partial<UserType> = {
        id: user.id,
        name: formData.name,
        email: formData.email,
        hc_roles: formData.roles, // Map roles to hc_roles for backend
        languages: formData.languages,
        access_to_athena: formData.access_to_athena,
        photo_url: formData.photo_url,
        ...(Object.keys(athenaRolesUpdate).length > 0 && { athena_roles: athenaRolesUpdate }),
      };

      const { updateUser } = await import('@/services/user.service');

      const updatedUserFromApi = await updateUser(userIdNumber, updatedUserPayload);

      // Refresh users after update
      await getUsers();

      // Update local user state with the response from API (includes all fields)
      setUser(updatedUserFromApi);
    } catch (error) {
      console.error('Error updating user:', error);
      setErrors({ submit: 'Failed to update user. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitUpdate();
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAvatarFile(file);

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
        // Auto-upload the file
        handleAvatarUpload(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarUpload = async (file?: File) => {
    const fileToUpload = file || avatarFile;
    if (!fileToUpload || !user) return;

    try {
      setIsLoading(true);

      // Upload avatar to backend
      const { updateUserAvatar } = await import('@/services/user.service');
      const userIdNumber = getUserIdNumber(user.id);
      if (!userIdNumber) {
        setErrors({ avatar: 'Invalid user id. Please refresh the page.' });
        return;
      }
      const updatedUser = await updateUserAvatar(userIdNumber, fileToUpload);

      // Update local state
      setUser(updatedUser);
      setFormData((prev) => ({ ...prev, photo_url: updatedUser.photo_url || '' }));
      setAvatarPreview(null);
      setAvatarFile(null);
    } catch (error) {
      console.error('Error uploading avatar:', error);
      setErrors({ avatar: 'Failed to upload avatar' });
    } finally {
      setIsLoading(false);
    }
  };
  // Loading state
  if (!user) {
    return (
      <Container size='expand'>
        <EmptyContent
          size='medium'
          withIconBox
          disableAnimation
          icon={<Spinner />}
          description='Loading user details...'
        />
      </Container>
    );
  }

  return (
    <Card isPanel>
      {/* Header with back button */}
      <CardHeader
        divider
        style={{
          alignItems: 'flex-end',
        }}
        tagline={
          <Button
            variant='ghost'
            size='xsmall'
            startIcon={<IconArrowLeft />}
            onClick={() => router.push('/users')}
          >
            Back to Users
          </Button>
        }
        cardTitle='User Details'
        endSlot={
          canManage && (
            <Button
              type='submit'
              variant='contained'
              highContrast
              size='small'
              // loading={isLoading}
              startIcon={isLoading ? <Spinner /> : <IconDeviceFloppy />}
              onClick={() => {
                void submitUpdate();
              }}
              disabled={isLoading}
            >
              Update Details
              {/*{isLoading ? 'Updating...' : 'Update Details'}*/}
            </Button>
          )
        }
      />

      <CardContent>
        <Container padding='none' size='large' align='left'>
          <form onSubmit={handleSubmit}>
            <Card variant='contained'>
              {/* User Profile Section */}
              <CardHeader
                divider
                gap='5'
                startSlot={
                  <div style={{ position: 'relative' }}>
                    <Avatar
                      src={avatarPreview || formData.photo_url || user.photo_url}
                      fallback={user.name?.[0]?.toUpperCase() || 'U'}
                      size='xxlarge'
                    />
                    {canManage && (
                      <Button
                        isIconOnly
                        type='button'
                        size='xsmall'
                        color='default'
                        variant='contained'
                        style={{
                          position: 'absolute',
                          bottom: '-4px',
                          right: '-4px',
                        }}
                        onClick={() => document.getElementById('avatar-upload')?.click()}
                      >
                        <IconCamera />
                      </Button>
                    )}
                    <input
                      id='avatar-upload'
                      type='file'
                      accept='image/*'
                      style={{ display: 'none' }}
                      onChange={handleAvatarChange}
                    />
                  </div>
                }
                cardTitle={user.name}
                subtitle={<DataCell type='email' value={user.email} />}
              >
                <DataList
                  mt='4'
                  style={{
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 'var(--space-8)',
                  }}
                  size='medium'
                  orientation='vertical'
                  items={(
                    [
                      {
                        label: 'User ID',
                        value: <DataCell noWrapper type='id' value={user.id} />,
                      },
                      {
                        label: 'Member Since',
                        value: <DataCell type='datetime' value={user.created_at || ''} />,
                      },
                      user.athena_last_login_at
                        ? {
                            label: 'Last Login',
                            value: (
                              <DataCell
                                highContrast
                                type='datetime'
                                value={user.athena_last_login_at}
                              />
                            ),
                          }
                        : null,
                    ] as Array<DataListItemRegular | null>
                  ).filter((x): x is DataListItemRegular => Boolean(x))}
                />
              </CardHeader>

              {/* Edit Form - Starting from left margin */}
              <CardContent
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-4)',
                  paddingLeft: 'calc( var(--space-9) + var(--space-5) + var(--card-padding))',
                }}
              >
                {/* Row 1: Name and Email */}
                <Grid
                  columns='2'
                  gap='4'
                  // style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}
                >
                  <TextField
                    label='Name'
                    disabled={!canManage}
                    required
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder='Enter full name'
                    error={!!errors.name}
                    errorMessage={errors.name}
                  />

                  <TextField
                    label='Email'
                    disabled={!canManage}
                    required
                    type='email'
                    value={formData.email}
                    onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder='Enter email address'
                    error={!!errors.email}
                    errorMessage={errors.email}
                  />
                </Grid>

                {/* Row 2: Roles and Languages */}
                <Grid gap='4' columns='2'>
                  <ConfigMultiSelect
                    configType='hcRoles'
                    label='HC Roles'
                    disabled={!canManage}
                    value={formData.roles}
                    onValueChange={(values: string[]) =>
                      setFormData((prev) => ({ ...prev, roles: values }))
                    }
                    placeholder='Select HC roles'
                    helpText='Roles from HC system'
                    showChips={true}
                    iconColor={false}
                  />

                  <ConfigSelect
                    disabled={!canManage}
                    configType='organizationRole'
                    label='Organization Role'
                    value={formData.organizationRole || undefined}
                    onValueChange={(value: string) =>
                      setFormData((prev) => ({ ...prev, organizationRole: value || '' }))
                    }
                    placeholder='Select organization role'
                    allowEmpty={true}
                  />
                </Grid>

                {/* Row 2.5: Languages */}
                <div>
                  <MultiSelect
                    label='Languages'
                    disabled={!canManage}
                    value={formData.languages}
                    onValueChange={(values: string[]) =>
                      setFormData((prev) => ({ ...prev, languages: values }))
                    }
                    options={nLocales.map((locale) => ({
                      value: locale.id || '',
                      label: locale.label || locale.id || 'Unknown',
                    }))}
                    placeholder='Select languages'
                    helpText='Languages this user can work with'
                  />
                </div>

                {/* Row 3: Athena Access, First Login, Last Login */}

                <DataList
                  mt='4'
                  style={{
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 'var(--space-8)',
                  }}
                  size='medium'
                  orientation='vertical'
                  items={[
                    {
                      label: 'Access to Athena',
                      value: (
                        <Flex direction='column' gap='2'>
                          <Flex direction='row' gap='2'>
                            <Switch
                              disabled={!canManage}
                              checked={formData.access_to_athena}
                              onCheckedChange={(checked) =>
                                setFormData((prev) => ({ ...prev, access_to_athena: checked }))
                              }
                            />
                            <Text size='2xsmall'>
                              {formData.access_to_athena ? 'Enabled' : 'Disabled'}
                            </Text>
                          </Flex>
                          <Hint>Control platform access</Hint>
                        </Flex>
                      ),
                    },
                    {
                      label: 'First Login',
                      value: (
                        <DataCell
                          type='datetime'
                          value={user.athena_first_login_at ? user.athena_first_login_at : 'Never'}
                        />
                      ),
                    },
                    {
                      label: 'Last Login',
                      value: (
                        <DataCell
                          type='datetime'
                          value={user.athena_last_login_at ? user.athena_last_login_at : 'Never'}
                        />
                      ),
                    },
                  ]}
                />

                {errors.submit && (
                  <Callout mt='4' color='error'>
                    {errors.submit}
                  </Callout>
                )}
              </CardContent>
            </Card>
          </form>
        </Container>
      </CardContent>
    </Card>
  );
}
