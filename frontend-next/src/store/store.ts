import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer } from 'redux-persist';
import { listenerMiddleware } from '@/store/listeners';
import {
  layoutPersistConfig,
  organizationsPersistConfig,
  sidebarPersistConfig,
  userPersistConfig,
} from '@/store/persist';
import { setupAppListeners } from '@/store/setupListeners';
import { bidReducer } from '@/store/slices/bidSlice';
import { bidsFilterReducer } from '@/store/slices/bidsFilterSlice';
import { layoutReducer } from '@/store/slices/layoutSlice';
import { organizationsReducer } from '@/store/slices/organizationsSlice';
import { sidebarReducer } from '@/store/slices/sidebarSlice';
import { uiReducer } from '@/store/slices/uiSlice';
import { userReducer } from '@/store/slices/userSlice';

const rootReducer = combineReducers({
  user: persistReducer(userPersistConfig, userReducer),
  organizations: persistReducer(organizationsPersistConfig, organizationsReducer),
  layout: persistReducer(layoutPersistConfig, layoutReducer),
  ui: uiReducer,
  sidebar: persistReducer(sidebarPersistConfig, sidebarReducer),
  bid: bidReducer,
  bidsFilter: bidsFilterReducer,
});

export function makeStore() {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
      }).prepend(listenerMiddleware.middleware),
    devTools: process.env.NODE_ENV !== 'production',
  });

  setupAppListeners();
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
