import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Product } from '../types';

interface ProductState {
    products: Product[];
    addProduct: (product: Omit<Product, 'id'>) => void;
    editProduct: (id: string, updates: Partial<Product>) => void;
    deleteProduct: (id: string) => void;
}

export const useProductStore = create<ProductState>()(
    persist(
        (set) => ({
            products: [],
            addProduct: (product) =>
                set((state) => ({
                    products: [
                        ...state.products,
                        { ...product, id: Math.random().toString(36).substring(7) },
                    ],
                })),
            editProduct: (id, updates) =>
                set((state) => ({
                    products: state.products.map((p) =>
                        p.id === id ? { ...p, ...updates } : p
                    ),
                })),
            deleteProduct: (id) =>
                set((state) => ({
                    products: state.products.filter((p) => p.id !== id),
                })),
        }),
        {
            name: 'product-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
