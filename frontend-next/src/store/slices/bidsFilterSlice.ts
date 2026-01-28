import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface BidsFilterState {
  bidsFilter: string | null;
  projectsFilter: string | null;
}

const initialState: BidsFilterState = {
  bidsFilter: null,
  projectsFilter: null,
};

const bidsFilterSlice = createSlice({
  name: 'bidsFilter',
  initialState,
  reducers: {
    setBidsFilter(state, action: PayloadAction<string | null>) {
      state.bidsFilter = action.payload;
    },
    setProjectsFilter(state, action: PayloadAction<string | null>) {
      state.projectsFilter = action.payload;
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const { setBidsFilter, setProjectsFilter, resetFilters } = bidsFilterSlice.actions;
export const bidsFilterReducer = bidsFilterSlice.reducer;
