import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Store } from '../types';

interface StoreState {
    store: Store | null;
    applyForStore: (storeData: Omit<Store, 'id' | 'status'>) => Promise<void>;
    updateStoreStatus: (status: Store['status']) => void;
    resetStore: () => void;
}

export const useStoreStore = create<StoreState>()(
    persist(
        (set) => ({
            store: null,
            applyForStore: async (storeData) => {
                // Mock application
                console.log('Applying for store', storeData);
                set({
                    store: {
                        ...storeData,
                        id: 'store_1',
                        status: 'pending',
                    },
                });
            },
            updateStoreStatus: (status) =>
                set((state) => ({
                    store: state.store ? { ...state.store, status } : null,
                })),
            resetStore: () => set({ store: null }),
        }),
        {
            name: 'store-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
