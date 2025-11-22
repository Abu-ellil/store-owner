// API Configuration
export const API_CONFIG = {
    // For Android Emulator, use 10.0.2.2 instead of localhost
    // For iOS Simulator, use localhost
    // For physical device, use your computer's IP address (e.g., 192.168.1.x)
    BASE_URL: __DEV__
        ? 'http://10.0.2.2:5000/api' // Android Emulator
        : 'https://your-production-api.com/api',

    TIMEOUT: 30000, // 30 seconds

    RETRY_CONFIG: {
        retries: 3,
        // retryDelay can be a function; using constant delay of 1000ms per retry
        retryDelay: (retryCount: number, error: any) => 1000,
        retryCondition: (error: any) => {
            // Retry on network errors or 5xx server errors
            return !error.response || (error.response.status >= 500 && error.response.status <= 599);
        },
    },
};

// Alternative URLs for different environments
export const API_URLS = {
    ANDROID_EMULATOR: 'http://10.0.2.2:5000/api',
    IOS_SIMULATOR: 'http://localhost:5000/api',
    // Replace with your actual IP address when testing on physical device
    PHYSICAL_DEVICE: 'http://192.168.1.x:5000/api',
};
