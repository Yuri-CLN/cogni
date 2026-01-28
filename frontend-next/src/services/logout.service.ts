import { api } from '@/lib/api';
import { getClientStore } from '@/store/clientStore';
import { resetOrganizationsState } from '@/store/slices/organizationsSlice';
import { resetUserState } from '@/store/slices/userSlice';

export async function logout(): Promise<void> {
  await api.delete<{ success: boolean; message?: string }>('/api/auth/logout');

  // Clear session storage for organizations and user
  if (typeof window !== 'undefined') {
    // Clear redux state
    const { store } = getClientStore();
    store.dispatch(resetUserState());
    store.dispatch(resetOrganizationsState());

    // Clear session storage
    sessionStorage.removeItem('organizations-storage');
    sessionStorage.removeItem('user-storage');
  }
}

export async function logoutSilent(): Promise<void> {
  await api.delete<{ success: boolean; message?: string }>('/api/auth/logout');
}

export function redirectToLogin(): void {
  if (typeof window !== 'undefined') {
    // Clear browser history and redirect to login
    window.history.replaceState(null, '', '/login');
    window.location.replace('/login');
  }
}
