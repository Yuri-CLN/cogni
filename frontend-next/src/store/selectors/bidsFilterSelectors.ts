import type { RootState } from '@/store/store';

export const selectBidsFilterState = (state: RootState) => state.bidsFilter;
export const selectBidsFilter = (state: RootState) => state.bidsFilter.bidsFilter;
export const selectProjectsFilter = (state: RootState) => state.bidsFilter.projectsFilter;
