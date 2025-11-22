import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useOrderStore } from '../../store/useOrderStore';
import { Button } from '../../components/Button';
import { cn } from '../../lib/utils';

export const OrdersScreen = () => {
    const orders = useOrderStore((state) => state.orders);
    const updateOrderStatus = useOrderStore((state) => state.updateOrderStatus);
    const addMockOrder = useOrderStore((state) => state.addMockOrder);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-amber-100 text-amber-700';
            case 'preparing': return 'bg-blue-100 text-blue-700';
            case 'ready_for_delivery': return 'bg-green-100 text-green-700';
            case 'delivered': return 'bg-slate-100 text-slate-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
            <View className="flex-row items-center justify-between px-6 py-4 bg-white border-b border-slate-200">
                <Text className="text-xl font-bold text-slate-900">Orders</Text>
                <Button
                    title="Simulate Order"
                    variant="ghost"
                    onPress={addMockOrder}
                    className="h-8 px-3"
                />
            </View>

            <FlatList
                data={orders}
                keyExtractor={(item) => item.id}
                contentContainerClassName="p-4 space-y-4"
                renderItem={({ item }) => (
                    <View className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                        <View className="flex-row justify-between items-start mb-4">
                            <View>
                                <Text className="font-bold text-slate-900">Order #{item.id}</Text>
                                <Text className="text-slate-500 text-sm">
                                    {new Date(item.createdAt).toLocaleDateString()}
                                </Text>
                            </View>
                            <View className={cn('px-3 py-1 rounded-full', getStatusColor(item.status))}>
                                <Text className={cn('text-xs font-medium', getStatusColor(item.status).split(' ')[1])}>
                                    {item.status.replace(/_/g, ' ').toUpperCase()}
                                </Text>
                            </View>
                        </View>

                        <View className="space-y-2 mb-4">
                            {item.items.map((orderItem, index) => (
                                <View key={index} className="flex-row justify-between">
                                    <Text className="text-slate-700">
                                        {orderItem.quantity}x {orderItem.productName}
                                    </Text>
                                    <Text className="text-slate-900 font-medium">
                                        ${orderItem.price * orderItem.quantity}
                                    </Text>
                                </View>
                            ))}
                            <View className="h-[1px] bg-slate-100 my-2" />
                            <View className="flex-row justify-between">
                                <Text className="font-bold text-slate-900">Total</Text>
                                <Text className="font-bold text-indigo-600">${item.totalAmount}</Text>
                            </View>
                        </View>

                        <View className="flex-row space-x-2">
                            {item.status === 'pending' && (
                                <Button
                                    title="Start Preparing"
                                    onPress={() => updateOrderStatus(item.id, 'preparing')}
                                    className="flex-1 h-10"
                                />
                            )}
                            {item.status === 'preparing' && (
                                <Button
                                    title="Ready for Delivery"
                                    onPress={() => updateOrderStatus(item.id, 'ready_for_delivery')}
                                    className="flex-1 h-10 bg-green-600"
                                />
                            )}
                            {item.status === 'ready_for_delivery' && (
                                <Button
                                    title="Mark Delivered"
                                    onPress={() => updateOrderStatus(item.id, 'delivered')}
                                    className="flex-1 h-10 bg-slate-800"
                                />
                            )}
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <View className="items-center justify-center py-20">
                        <Text className="text-slate-400">No orders yet</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};
