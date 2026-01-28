import { useQueryClient } from '@tanstack/react-query';
import { createUserFn } from '@/services/queriesFn/usersMutationsFn';
import type { CreateUserData, User } from '@/types/AppData';
import { useApiMutation } from '@/utils/reactQueryUtils';

export function useCreateUser() {
  const queryClient = useQueryClient();

  const mutation = useApiMutation<User, Error, CreateUserData>(createUserFn, {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onSuccess: (_newUser) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  return {
    ...mutation,
    createUser: mutation.mutate,
    createUserAsync: mutation.mutateAsync,
  };
}
