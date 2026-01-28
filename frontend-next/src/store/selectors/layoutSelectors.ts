import type { RootState } from '@/store/store';

export const selectLayoutState = (state: RootState) => state.layout;
export const selectIsHeaderVisible = (state: RootState) => state.layout.isHeaderVisible;
export const selectIsScrollAreaEnabled = (state: RootState) => state.layout.isScrollAreaEnabled;
