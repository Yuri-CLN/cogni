import type { RootState } from '@/store/store';

export const selectSidebarState = (state: RootState) => state.sidebar;
export const selectIsSidebarOpen = (state: RootState) => state.sidebar.isSidebarOpen;
