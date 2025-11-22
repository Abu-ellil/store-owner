import './global.css';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuthStore } from './src/store/useAuthStore';
import { useStoreStore } from './src/store/useStoreStore';
import { LoginScreen } from './src/screens/auth/LoginScreen';
import { RegisterScreen } from './src/screens/auth/RegisterScreen';
import { ApplyStoreScreen } from './src/screens/store/ApplyStoreScreen';
import { WaitingForApprovalScreen } from './src/screens/store/WaitingForApprovalScreen';
import { ProductListScreen } from './src/screens/dashboard/ProductListScreen';
import { AddProductScreen } from './src/screens/dashboard/AddProductScreen';
import { EditProductScreen } from './src/screens/dashboard/EditProductScreen';
import { OrdersScreen } from './src/screens/dashboard/OrdersScreen';
import { AnalyticsScreen } from './src/screens/dashboard/AnalyticsScreen';
import { Feather } from '@expo/vector-icons';
import { View, ActivityIndicator } from 'react-native';
import { useEffect, useState } from 'react';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function DashboardTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopWidth: 1,
          borderTopColor: '#e2e8f0',
          height: 60,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#4f46e5',
        tabBarInactiveTintColor: '#64748b',
      }}
    >
      <Tab.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Feather name="bar-chart-2" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Products"
        component={ProductListScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Feather name="home" color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Feather name="shopping-bag" color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const store = useStoreStore((state) => state.store);
  const [isReady, setIsReady] = useState(false);

  // Hydration check (optional, but good practice with persist)
  useEffect(() => {
    // Simulate a small delay to ensure hydration is complete if needed
    // In a real app, zustand persist has onRehydrateStorage
    setTimeout(() => setIsReady(true), 500);
  }, []);

  if (!isReady) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          // Auth Stack
          <Stack.Group>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </Stack.Group>
        ) : !store ? (
          // No Store Application yet
          <Stack.Screen name="ApplyStore" component={ApplyStoreScreen} />
        ) : store.status === 'pending' ? (
          // Waiting for Approval
          <Stack.Screen name="WaitingForApproval" component={WaitingForApprovalScreen} />
        ) : store.status === 'rejected' ? (
          // Rejected (Reuse ApplyStore for simplicity or show rejection screen)
          <Stack.Screen name="ApplyStore" component={ApplyStoreScreen} />
        ) : (
          // Approved - Main App
          <Stack.Group>
            <Stack.Screen name="Dashboard" component={DashboardTabs} />
            <Stack.Screen name="AddProduct" component={AddProductScreen} />
            <Stack.Screen name="EditProduct" component={EditProductScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
