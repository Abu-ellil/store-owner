export interface User {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
}

export interface Store {
    id: string;
    ownerId: string;
    name: string;
    address: string;
    gpsLocation: { lat: number; lng: number } | null;
    bio: string;
    image: string;
    category: string;
    ownerIdImage: string;
    status: 'pending' | 'approved' | 'rejected';
}

export interface Product {
    id: string;
    storeId: string;
    name: string;
    description: string;
    price: number;
    image: string;
    stock: number;
}

export interface OrderItem {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
}

export interface Order {
    id: string;
    storeId: string;
    customerId: string;
    items: OrderItem[];
    totalAmount: number;
    status: 'pending' | 'preparing' | 'ready_for_delivery' | 'delivered';
    createdAt: string;
}
