import createWebStorage from 'redux-persist/lib/storage/createWebStorage';

type PersistStorage = ReturnType<typeof createWebStorage>;

function createNoopStorage(): PersistStorage {
  return {
    getItem(_key: string) {
      return Promise.resolve(null);
    },
    setItem(_key: string, value: string) {
      void value;
      return Promise.resolve();
    },
    removeItem(_key: string) {
      return Promise.resolve();
    },
  };
}

export const localPersistStorage: PersistStorage =
  typeof window !== 'undefined' ? createWebStorage('local') : createNoopStorage();

export const sessionPersistStorage: PersistStorage =
  typeof window !== 'undefined' ? createWebStorage('session') : createNoopStorage();
