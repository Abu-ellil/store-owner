import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';
import { User } from '../types';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    login: (phone: string) => Promise<void>;
    register: (firstName: string, lastName: string, phone: string) => Promise<void>;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,
            login: async (phone) => {
                // Mock login
                console.log('Logging in with', phone);
                set({
                    user: {
                        id: '1',
                        firstName: 'John',
                        lastName: 'Doe',
                        phone,
                    },
                    isAuthenticated: true,
                });
            },
            register: async (firstName, lastName, phone) => {
                // Mock register
                console.log('Registering', firstName, lastName, phone);
                set({
                    user: {
                        id: '1',
                        firstName,
                        lastName,
                        phone,
                    },
                    isAuthenticated: true,
                });
            },
            logout: () => set({ user: null, isAuthenticated: false }),
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
