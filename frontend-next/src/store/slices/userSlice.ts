import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AccessMap } from '@/permissions';
import type { User } from '@/types/AppData';

type Permissions = User['account']['role']['permissions'];
type UserAccount = User['account'];

export type UserRole = 'client' | 'project_manager' | 'account_manager' | null;

export interface UserState {
  user: User | null;
  userRole: UserRole;
  permissions: Permissions | null;
  access: AccessMap | null;
  userAccount: UserAccount | null;
}

const initialState: UserState = {
  user: null,
  userRole: null,
  permissions: null,
  access: null,
  userAccount: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<User | null>) {
      state.user = action.payload;
    },
    setUserRole(state, action: PayloadAction<UserRole>) {
      state.userRole = action.payload;
    },
    setPermissions(state, action: PayloadAction<Permissions | null>) {
      state.permissions = action.payload;
    },
    setAccess(state, action: PayloadAction<AccessMap | null>) {
      state.access = action.payload;
    },
    setUserAccount(state, action: PayloadAction<UserAccount | null>) {
      state.userAccount = action.payload;
    },
    resetUserState() {
      return initialState;
    },
  },
});

export const { setUser, setUserRole, setPermissions, setAccess, setUserAccount, resetUserState } =
  userSlice.actions;

export const userReducer = userSlice.reducer;
