import type { RootState } from '@/store/store';

export const selectUIState = (state: RootState) => state.ui;
export const selectSidebarCollapsed = (state: RootState) => state.ui.sidebarCollapsed;
