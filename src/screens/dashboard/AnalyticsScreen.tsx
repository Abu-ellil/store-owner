import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useOrderStore } from '../../store/useOrderStore';
import { useProductStore } from '../../store/useProductStore';
import { Card } from '../../components/Card';
import { Feather } from '@expo/vector-icons';

export const AnalyticsScreen = () => {
    const orders = useOrderStore((state) => state.orders);
    const products = useProductStore((state) => state.products);

    const totalSales = orders.reduce((acc, order) => acc + order.totalAmount, 0);
    const lowStockProducts = products.filter((p) => p.stock < 5);

    return (
        <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
            <ScrollView className="flex-1 px-6 py-6">
                <View className="mb-6">
                    <Text className="text-2xl font-bold text-slate-900">Analytics</Text>
                </View>

                <View className="space-y-6">
                    <Card className="bg-indigo-600 border-indigo-600">
                        <View className="flex-row items-center space-x-4">
                            <View className="p-3 bg-white/20 rounded-full">
                                <Feather name="dollar-sign" size={24} color="white" />
                            </View>
                            <View>
                                <Text className="text-indigo-100 font-medium">Total Sales</Text>
                                <Text className="text-3xl font-bold text-white">${totalSales.toFixed(2)}</Text>
                            </View>
                        </View>
                    </Card>

                    <View>
                        <Text className="text-lg font-bold text-slate-900 mb-4">Warnings</Text>
                        {lowStockProducts.length > 0 ? (
                            lowStockProducts.map((product) => (
                                <Card key={product.id} className="mb-3 border-l-4 border-l-amber-500">
                                    <View className="flex-row items-center space-x-3">
                                        <Feather name="alert-triangle" size={20} color="#f59e0b" />
                                        <View>
                                            <Text className="font-semibold text-slate-900">{product.name}</Text>
                                            <Text className="text-slate-500 text-sm">Low stock: {product.stock} remaining</Text>
                                        </View>
                                    </View>
                                </Card>
                            ))
                        ) : (
                            <Card className="bg-green-50 border-green-200">
                                <View className="flex-row items-center space-x-3">
                                    <Feather name="trending-up" size={20} color="#16a34a" />
                                    <Text className="text-green-700 font-medium">All stock levels are healthy</Text>
                                </View>
                            </Card>
                        )}
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};
