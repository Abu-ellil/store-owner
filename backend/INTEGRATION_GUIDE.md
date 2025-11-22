# 🔗 React Native Integration Guide

This guide shows you how to integrate your React Native Store Owner app with the backend API.

## 📋 Table of Contents
1. [Setup](#setup)
2. [API Configuration](#api-configuration)
3. [Update Zustand Stores](#update-zustand-stores)
4. [Update Services](#update-services)
5. [Update Screens](#update-screens)
6. [Error Handling](#error-handling)
7. [Testing](#testing)

---

## 🚀 Setup

### 1. Install Required Packages

Your app already has most dependencies, but ensure you have:

```bash
# Already installed in your project
# @react-native-async-storage/async-storage
# expo-image-picker
```

### 2. Find Your Computer's IP Address

For testing on a physical device:

**Windows:**
```bash
ipconfig
# Look for "IPv4 Address" (e.g., 192.168.1.100)
```

**macOS/Linux:**
```bash
ifconfig | grep "inet "
# Look for your local IP (e.g., 192.168.1.100)
```

---

## ⚙️ API Configuration

### Create API Configuration File

Create `src/config/api.ts`:

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Change this to your computer's IP when testing on physical device
// Use 'localhost' when testing on emulator
const BASE_URL = __DEV__ 
  ? 'http://192.168.1.100:5000/api'  // Replace with your IP
  : 'https://your-production-api.com/api';

export const API_URL = BASE_URL;

// Helper function to get auth headers
export const getAuthHeaders = async () => {
  const token = await AsyncStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Helper function for API calls
export const apiCall = async (
  endpoint: string,
  options: RequestInit = {}
) => {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};
```

---

## 🗄️ Update Zustand Stores

### 1. Update `useAuthStore.ts`

```typescript
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';
import { User } from '../types';
import { apiCall } from '../config/api';

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    error: string | null;
    register: (data: {
        firstName: string;
        lastName: string;
        phone: string;
        password: string;
    }) => Promise<void>;
    login: (phone: string, password: string) => Promise<void>;
    logout: () => void;
    loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isLoading: false,
            error: null,

            register: async (data) => {
                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await apiCall('/auth/register', {
                        method: 'POST',
                        body: JSON.stringify(data),
                    });

                    await AsyncStorage.setItem('token', response.data.token);
                    
                    set({
                        user: response.data.user,
                        token: response.data.token,
                        isLoading: false,
                    });
                } catch (error: any) {
                    set({ error: error.message, isLoading: false });
                    throw error;
                }
            },

            login: async (phone, password) => {
                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await apiCall('/auth/login', {
                        method: 'POST',
                        body: JSON.stringify({ phone, password }),
                    });

                    await AsyncStorage.setItem('token', response.data.token);
                    
                    set({
                        user: response.data.user,
                        token: response.data.token,
                        isLoading: false,
                    });
                } catch (error: any) {
                    set({ error: error.message, isLoading: false });
                    throw error;
                }
            },

            logout: async () => {
                await AsyncStorage.removeItem('token');
                set({ user: null, token: null });
            },

            loadUser: async () => {
                try {
                    const token = await AsyncStorage.getItem('token');
                    if (!token) return;

                    const response = await apiCall('/auth/me');
                    set({ user: response.data, token });
                } catch (error) {
                    await AsyncStorage.removeItem('token');
                    set({ user: null, token: null });
                }
            },
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
```

### 2. Update `useStoreStore.ts`

```typescript
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Store } from '../types';
import { apiCall } from '../config/api';

interface StoreState {
    store: Store | null;
    isLoading: boolean;
    error: string | null;
    applyForStore: (storeData: Omit<Store, 'id' | 'status'>) => Promise<void>;
    updateStore: (storeId: string, data: Partial<Store>) => Promise<void>;
    fetchMyStore: () => Promise<void>;
    resetStore: () => void;
}

export const useStoreStore = create<StoreState>()(
    persist(
        (set) => ({
            store: null,
            isLoading: false,
            error: null,

            applyForStore: async (storeData) => {
                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await apiCall('/stores', {
                        method: 'POST',
                        body: JSON.stringify(storeData),
                    });

                    set({ store: response.data, isLoading: false });
                } catch (error: any) {
                    set({ error: error.message, isLoading: false });
                    throw error;
                }
            },

            updateStore: async (storeId, data) => {
                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await apiCall(`/stores/${storeId}`, {
                        method: 'PUT',
                        body: JSON.stringify(data),
                    });

                    set({ store: response.data, isLoading: false });
                } catch (error: any) {
                    set({ error: error.message, isLoading: false });
                    throw error;
                }
            },

            fetchMyStore: async () => {
                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await apiCall('/stores/owner/me');
                    set({ store: response.data, isLoading: false });
                } catch (error: any) {
                    // Store not found is okay (user hasn't applied yet)
                    set({ store: null, isLoading: false });
                }
            },

            resetStore: () => set({ store: null }),
        }),
        {
            name: 'store-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
```

### 3. Update `useProductStore.ts`

```typescript
import { create } from 'zustand';
import { Product } from '../types';
import { apiCall } from '../config/api';

interface ProductState {
    products: Product[];
    isLoading: boolean;
    error: string | null;
    fetchProducts: (storeId: string) => Promise<void>;
    addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
    updateProduct: (productId: string, data: Partial<Product>) => Promise<void>;
    deleteProduct: (productId: string) => Promise<void>;
}

export const useProductStore = create<ProductState>((set, get) => ({
    products: [],
    isLoading: false,
    error: null,

    fetchProducts: async (storeId) => {
        try {
            set({ isLoading: true, error: null });
            
            const response = await apiCall(`/products/store/${storeId}`);
            set({ products: response.data, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    addProduct: async (product) => {
        try {
            set({ isLoading: true, error: null });
            
            const response = await apiCall('/products', {
                method: 'POST',
                body: JSON.stringify(product),
            });

            set((state) => ({
                products: [...state.products, response.data],
                isLoading: false,
            }));
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    updateProduct: async (productId, data) => {
        try {
            set({ isLoading: true, error: null });
            
            const response = await apiCall(`/products/${productId}`, {
                method: 'PUT',
                body: JSON.stringify(data),
            });

            set((state) => ({
                products: state.products.map((p) =>
                    p.id === productId ? response.data : p
                ),
                isLoading: false,
            }));
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },

    deleteProduct: async (productId) => {
        try {
            set({ isLoading: true, error: null });
            
            await apiCall(`/products/${productId}`, {
                method: 'DELETE',
            });

            set((state) => ({
                products: state.products.filter((p) => p.id !== productId),
                isLoading: false,
            }));
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },
}));
```

### 4. Update `useOrderStore.ts`

```typescript
import { create } from 'zustand';
import { Order } from '../types';
import { apiCall } from '../config/api';

interface OrderState {
    orders: Order[];
    isLoading: boolean;
    error: string | null;
    fetchOrders: (status?: string) => Promise<void>;
    updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
}

export const useOrderStore = create<OrderState>((set) => ({
    orders: [],
    isLoading: false,
    error: null,

    fetchOrders: async (status) => {
        try {
            set({ isLoading: true, error: null });
            
            const endpoint = status 
                ? `/orders/store/me?status=${status}`
                : '/orders/store/me';
            
            const response = await apiCall(endpoint);
            set({ orders: response.data, isLoading: false });
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
        }
    },

    updateOrderStatus: async (orderId, status) => {
        try {
            set({ isLoading: true, error: null });
            
            const response = await apiCall(`/orders/${orderId}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status }),
            });

            set((state) => ({
                orders: state.orders.map((o) =>
                    o.id === orderId ? response.data : o
                ),
                isLoading: false,
            }));
        } catch (error: any) {
            set({ error: error.message, isLoading: false });
            throw error;
        }
    },
}));
```

---

## 🖼️ Update Cloudinary Service

Update `src/services/cloudinary.ts`:

```typescript
export const uploadImageToCloudinary = async (uri: string): Promise<string> => {
    try {
        const formData = new FormData();
        
        // Extract filename from URI
        const filename = uri.split('/').pop() || 'image.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        formData.append('file', {
            uri,
            name: filename,
            type,
        } as any);

        formData.append('upload_preset', 'your_upload_preset'); // Get from Cloudinary
        formData.append('cloud_name', 'your_cloud_name'); // Get from Cloudinary

        const response = await fetch(
            'https://api.cloudinary.com/v1_1/your_cloud_name/image/upload',
            {
                method: 'POST',
                body: formData,
            }
        );

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error('Image upload failed');
        }

        return data.secure_url;
    } catch (error) {
        console.error('Cloudinary upload error:', error);
        throw error;
    }
};
```

---

## 📱 Update Screens

### Update `ApplyStoreScreen.tsx`

```typescript
import { useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useStoreStore } from '../../store/useStoreStore';
import { uploadImageToCloudinary } from '../../services/cloudinary';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Feather } from '@expo/vector-icons';

export const ApplyStoreScreen = ({ navigation }: any) => {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [bio, setBio] = useState('');
    const [category, setCategory] = useState('');
    const [image, setImage] = useState<string | null>(null);
    const [ownerIdImage, setOwnerIdImage] = useState<string | null>(null);

    const { applyForStore, isLoading } = useStoreStore();

    const pickImage = async (setImageFn: (uri: string) => void) => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setImageFn(result.assets[0].uri);
        }
    };

    const handleApply = async () => {
        if (!name || !address || !bio || !category || !image || !ownerIdImage) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }

        try {
            // Upload images first
            const imageUrl = await uploadImageToCloudinary(image);
            const ownerIdUrl = await uploadImageToCloudinary(ownerIdImage);

            // Apply for store
            await applyForStore({
                name,
                address,
                bio,
                category,
                image: imageUrl,
                ownerIdImage: ownerIdUrl,
                gpsLocation: { lat: 0, lng: 0 }, // TODO: Get actual location
                ownerId: '', // Will be set by backend
            });

            Alert.alert('Success', 'Store application submitted!', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to submit application');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView className="flex-1 px-6 py-6">
                <View className="mb-8">
                    <Text className="text-3xl font-bold text-slate-900">Apply for Store</Text>
                    <Text className="mt-2 text-slate-600">
                        Fill in the details to register your store.
                    </Text>
                </View>

                <View className="space-y-6">
                    <TouchableOpacity
                        onPress={() => pickImage(setImage)}
                        className="h-48 w-full items-center justify-center rounded-xl bg-slate-100 overflow-hidden"
                    >
                        {image ? (
                            <Image source={{ uri: image }} className="h-full w-full" />
                        ) : (
                            <View className="items-center">
                                <Feather name="camera" size={32} color="#64748b" />
                                <Text className="mt-2 text-slate-500">Upload Store Image</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <Input label="Store Name" value={name} onChangeText={setName} />
                    <Input label="Category" value={category} onChangeText={setCategory} />
                    <Input 
                        label="Bio" 
                        value={bio} 
                        onChangeText={setBio} 
                        multiline 
                        numberOfLines={3} 
                        className="h-24 py-3" 
                    />
                    <Input label="Address" value={address} onChangeText={setAddress} />

                    <View>
                        <Text className="mb-2 text-sm font-medium text-slate-700">Owner ID</Text>
                        <TouchableOpacity
                            onPress={() => pickImage(setOwnerIdImage)}
                            className="h-32 w-full items-center justify-center rounded-xl bg-slate-100 overflow-hidden border border-dashed border-slate-300"
                        >
                            {ownerIdImage ? (
                                <Image source={{ uri: ownerIdImage }} className="h-full w-full" />
                            ) : (
                                <View className="items-center">
                                    <Text className="text-slate-500">Upload ID Document</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    <Button 
                        title="Submit Application" 
                        onPress={handleApply} 
                        loading={isLoading} 
                        className="mb-10" 
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};
```

---

## 🚨 Error Handling

Create `src/utils/errorHandler.ts`:

```typescript
import { Alert } from 'react-native';

export const handleApiError = (error: any) => {
    let message = 'Something went wrong';

    if (error.response?.data?.message) {
        message = error.response.data.message;
    } else if (error.message) {
        message = error.message;
    }

    Alert.alert('Error', message);
};

export const showSuccess = (message: string) => {
    Alert.alert('Success', message);
};
```

---

## 🧪 Testing

### 1. Start Backend Server
```bash
cd backend
npm run dev
```

### 2. Update API URL
In `src/config/api.ts`, set your IP address.

### 3. Test Authentication
1. Open your app
2. Try registering a new user
3. Check if token is saved
4. Try logging in

### 4. Test Store Application
1. Login
2. Apply for a store
3. Check backend logs
4. Verify in MongoDB

### 5. Test Products
1. Approve your store (using API or MongoDB)
2. Try adding a product
3. Update and delete products

---

## 📝 Checklist

- [ ] Backend server is running
- [ ] MongoDB is running
- [ ] Updated API_URL with correct IP
- [ ] Cloudinary credentials configured
- [ ] All Zustand stores updated
- [ ] Error handling implemented
- [ ] Tested authentication flow
- [ ] Tested store application
- [ ] Tested product management
- [ ] Tested order management

---

## 🐛 Common Issues

### Issue: Network Request Failed
**Solution:** Check if:
- Backend server is running
- IP address is correct
- Phone/emulator is on same network
- Firewall isn't blocking the port

### Issue: 401 Unauthorized
**Solution:**
- Check if token is being sent
- Verify token hasn't expired
- Try logging in again

### Issue: Image Upload Fails
**Solution:**
- Check Cloudinary credentials
- Verify upload preset is set
- Check image file size

---

## 🎉 You're Done!

Your React Native app is now connected to the backend API!

**Next Steps:**
1. Test all features thoroughly
2. Add loading states and error messages
3. Implement proper navigation
4. Add data validation
5. Optimize performance
6. Prepare for production

---

**Need help?** Check the backend documentation or create an issue.
