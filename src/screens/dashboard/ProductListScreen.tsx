import { View, Text, FlatList, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useProductStore } from '../../store/useProductStore';
import { Button } from '../../components/Button';
import { Feather } from '@expo/vector-icons';

export const ProductListScreen = ({ navigation }: any) => {
    const products = useProductStore((state) => state.products);
    const deleteProduct = useProductStore((state) => state.deleteProduct);

    return (
        <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
            <View className="flex-row items-center justify-between px-6 py-4 bg-white border-b border-slate-200">
                <Text className="text-xl font-bold text-slate-900">Products</Text>
                <TouchableOpacity onPress={() => navigation.navigate('AddProduct')}>
                    <View className="bg-indigo-600 p-2 rounded-full">
                        <Feather name="plus" size={24} color="white" />
                    </View>
                </TouchableOpacity>
            </View>

            <FlatList
                data={products}
                keyExtractor={(item) => item.id}
                contentContainerClassName="p-4 space-y-4"
                renderItem={({ item }) => (
                    <View className="flex-row bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                        <Image
                            source={{ uri: item.image }}
                            className="h-20 w-20 rounded-lg bg-slate-100"
                        />
                        <View className="flex-1 ml-4 justify-between">
                            <View>
                                <Text className="font-semibold text-slate-900">{item.name}</Text>
                                <Text className="text-slate-500 text-sm" numberOfLines={1}>
                                    {item.description}
                                </Text>
                            </View>
                            <View className="flex-row items-center justify-between mt-2">
                                <Text className="font-bold text-indigo-600">${item.price}</Text>
                                <View className="flex-row space-x-2">
                                    <TouchableOpacity
                                        onPress={() => navigation.navigate('EditProduct', { product: item })}
                                        className="p-2 bg-slate-100 rounded-full"
                                    >
                                        <Feather name="edit-2" size={16} color="#475569" />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => deleteProduct(item.id)}
                                        className="p-2 bg-red-50 rounded-full"
                                    >
                                        <Feather name="trash-2" size={16} color="#ef4444" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <View className="items-center justify-center py-20">
                        <Text className="text-slate-400">No products yet</Text>
                        <Button
                            title="Add your first product"
                            variant="ghost"
                            onPress={() => navigation.navigate('AddProduct')}
                        />
                    </View>
                }
            />
        </SafeAreaView>
    );
};
