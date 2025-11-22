import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Order } from '../types';

interface OrderState {
    orders: Order[];
    updateOrderStatus: (orderId: string, status: Order['status']) => void;
    addMockOrder: () => void;
}

export const useOrderStore = create<OrderState>()(
    persist(
        (set) => ({
            orders: [],
            updateOrderStatus: (orderId, status) =>
                set((state) => ({
                    orders: state.orders.map((o) =>
                        o.id === orderId ? { ...o, status } : o
                    ),
                })),
            addMockOrder: () =>
                set((state) => ({
                    orders: [
                        {
                            id: Math.random().toString(36).substring(7),
                            storeId: 'store_1',
                            customerId: 'cust_1',
                            items: [
                                {
                                    productId: 'prod_1',
                                    productName: 'Sample Product',
                                    quantity: 1,
                                    price: 100,
                                },
                            ],
                            totalAmount: 100,
                            status: 'pending',
                            createdAt: new Date().toISOString(),
                        },
                        ...state.orders,
                    ],
                })),
        }),
        {
            name: 'order-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
