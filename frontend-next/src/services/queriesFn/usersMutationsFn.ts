import { API_CONFIG, API_ENDPOINTS } from '@/config/api';
import { api } from '@/lib/api';
import type { CreateUserData, UpdateUserData, User } from '@/types/AppData';

export const createUserFn = async (userData: CreateUserData): Promise<User> => {
  const response = await api.post<{ user: User }>(API_ENDPOINTS.USERS, userData);

  if (!response.success || !response.data) {
    throw new Error(`Failed to create user: ${response.message || response.status}`);
  }

  return response.data.user;
};

export interface UpdateUserParams {
  userId: number;
  userData: UpdateUserData;
}

export const updateUserFn = async ({ userId, userData }: UpdateUserParams): Promise<User> => {
  const response = await api.put<{ user: User }>(`${API_ENDPOINTS.USERS}/${userId}`, userData);

  if (!response.success || !response.data) {
    throw new Error(`Failed to update user: ${response.message || response.status}`);
  }

  return response.data.user;
};

export const deleteUserFn = async (userId: number): Promise<void> => {
  const response = await api.delete(`${API_ENDPOINTS.USERS}/${userId}`);

  if (!response.success) {
    throw new Error(`Failed to delete user: ${response.message || response.status}`);
  }
};

export interface UpdateUserAvatarParams {
  userId: number;
  avatarFile: File;
}

interface UpdateUserAvatarResponse {
  user: User;
}

interface ErrorResponse {
  detail?: string;
}

export const updateUserAvatarFn = async ({
  userId,
  avatarFile,
}: UpdateUserAvatarParams): Promise<User> => {
  const formData = new FormData();
  formData.append('avatar_file', avatarFile);

  const response = await fetch(`${API_CONFIG.BASE_URL}${API_ENDPOINTS.USERS}/${userId}/avatar`, {
    method: 'PUT',
    body: formData,
    credentials: 'include',
  });

  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as ErrorResponse;
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  const result = (await response.json()) as UpdateUserAvatarResponse;
  return result.user;
};
