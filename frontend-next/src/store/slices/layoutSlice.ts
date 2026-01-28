import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface LayoutState {
  isHeaderVisible: boolean;
  isScrollAreaEnabled: boolean;
}

const initialState: LayoutState = {
  isHeaderVisible: false,
  isScrollAreaEnabled: true,
};

const layoutSlice = createSlice({
  name: 'layout',
  initialState,
  reducers: {
    setHeaderVisible(state, action: PayloadAction<boolean>) {
      state.isHeaderVisible = action.payload;
    },
    toggleHeaderVisible(state) {
      state.isHeaderVisible = !state.isHeaderVisible;
    },
    setScrollAreaEnabled(state, action: PayloadAction<boolean>) {
      state.isScrollAreaEnabled = action.payload;
    },
  },
});

export const { setHeaderVisible, toggleHeaderVisible, setScrollAreaEnabled } = layoutSlice.actions;
export const layoutReducer = layoutSlice.reducer;
