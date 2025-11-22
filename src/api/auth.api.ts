import apiClient from './client';

export interface RegisterData {
    firstName: string;
    lastName: string;
    phone: string;
    password: string;
}

export interface LoginData {
    phone: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    token: string;
    user: {
        _id: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: string;
    };
}

export interface UserResponse {
    success: boolean;
    user: {
        _id: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: string;
    };
}

// Register new user
export const register = async (data: RegisterData): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    return response.data;
};

// Login user
export const login = async (data: LoginData): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    return response.data;
};

// Get current user profile
export const getMe = async (): Promise<UserResponse> => {
    const response = await apiClient.get<UserResponse>('/auth/me');
    return response.data;
};
