import { type Persistor, persistStore } from 'redux-persist';
import type { AppStore } from '@/store/store';
import { makeStore } from '@/store/store';

let store: AppStore | null = null;
let persistor: Persistor | null = null;

export function getClientStore() {
  if (!store) {
    store = makeStore();
  }
  if (!persistor) {
    persistor = persistStore(store);
  }
  return { store, persistor };
}
