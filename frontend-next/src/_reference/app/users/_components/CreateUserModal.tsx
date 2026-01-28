import { useQueryClient } from '@tanstack/react-query';
import { IconKey, IconMail, IconUser } from '@tabler/icons-react';
import { type FormEvent, useState } from 'react';
import { Button, Dialog, MultiSelect, Switch, TextField } from '@/components/ui';
import { useToast } from '@/hooks/use-toast';
import { createUserFn } from '@/services/queriesFn/usersMutationsFn';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentOrganization } from '@/store/selectors/organizationsSelectors';
import { type CreateUserData, type User as UserType } from '@/types/AppData';
import { useApiMutation } from '@/utils/reactQueryUtils';

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserCreated: (user: UserType) => void;
  locales: Array<{ id: string; label: string }>;
}

export default function CreateUserModal({
  isOpen,
  onClose,
  onUserCreated,
  locales,
}: CreateUserModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const currentOrganization = useAppSelector(selectCurrentOrganization);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    roles: [] as string[],
    languages: [] as string[],
    access_to_athena: true,
  });

  const handleClose = () => {
    setFormData({
      name: '',
      email: '',
      roles: [],
      languages: [],
      access_to_athena: true,
    });
    onClose();
  };

  const createUserMutation = useApiMutation<UserType, Error, CreateUserData>(createUserFn, {
    onSuccess: (newUser) => {
      toast({
        title: 'Success',
        description: 'User created successfully',
        variant: 'default',
      });

      const orgId = currentOrganization?.id;
      if (orgId) {
        queryClient.invalidateQueries({ queryKey: ['users', orgId] });
      }

      onUserCreated(newUser);
      handleClose();
    },
    onError: (error) => {
      console.error('Error creating user:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create user',
        variant: 'destructive',
      });
    },
  });

  const roleOptions = [
    { value: 'user_translator', label: 'Translator' },
    { value: 'user_vendor', label: 'Vendor' },
    { value: 'user_customer', label: 'Customer' },
    { value: 'user_manager', label: 'Manager' },
    { value: 'user_other_worker', label: 'Worker' },
  ];

  const languageOptions = locales.map((locale) => ({
    value: locale.id,
    label: locale.label,
  }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    createUserMutation.mutate({
      name: formData.name,
      email: formData.email,
      roles: formData.roles,
      languages: formData.languages,
      access_to_athena: formData.access_to_athena,
    });
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleClose}>
      <Dialog.Content size='medium' className='create-user-modal'>
        <Dialog.Title>Create New User</Dialog.Title>
        <Dialog.Description>Add a new team member to your organization</Dialog.Description>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Name and Email on same line */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 1 }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    marginBottom: '4px',
                    color: 'var(--gray-12)',
                  }}
                >
                  Name *
                </label>
                <TextField
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder='Enter full name'
                  required
                  startSlot={<IconUser size={16} />}
                />
              </div>

              <div style={{ flex: 1 }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    marginBottom: '4px',
                    color: 'var(--gray-12)',
                  }}
                >
                  Email *
                </label>
                <TextField
                  type='email'
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder='Enter email address'
                  required
                  startSlot={<IconMail size={16} />}
                />
              </div>
            </div>

            {/* Roles Field */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '500',
                  marginBottom: '4px',
                  color: 'var(--gray-12)',
                }}
              >
                Roles
              </label>
              <MultiSelect
                options={roleOptions}
                value={formData.roles}
                onValueChange={(values) => setFormData((prev) => ({ ...prev, roles: values }))}
                placeholder='Select roles'
              />
            </div>

            {/* Languages Field */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '500',
                  marginBottom: '4px',
                  color: 'var(--gray-12)',
                }}
              >
                Languages
              </label>
              <MultiSelect
                options={languageOptions}
                value={formData.languages}
                onValueChange={(values) => setFormData((prev) => ({ ...prev, languages: values }))}
                placeholder='Select languages'
              />
            </div>

            {/* Athena Access Field */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Switch
                checked={formData.access_to_athena}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, access_to_athena: checked }))
                }
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <IconKey size={16} />
                <span style={{ fontSize: '14px', fontWeight: '500' }}>Access to Athena</span>
              </div>
            </div>
          </div>

          <div
            style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '16px' }}
          >
            <Button type='button' variant='outlined' onClick={handleClose}>
              Cancel
            </Button>
            <Button type='submit' disabled={createUserMutation.isPending}>
              {createUserMutation.isPending ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  );
}
