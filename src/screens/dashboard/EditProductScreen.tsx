import { useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useProductStore } from '../../store/useProductStore';
import { uploadImageToCloudinary } from '../../services/cloudinary';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Feather } from '@expo/vector-icons';

export const EditProductScreen = ({ navigation, route }: any) => {
    const { product } = route.params;
    const [name, setName] = useState(product.name);
    const [description, setDescription] = useState(product.description);
    const [price, setPrice] = useState(product.price.toString());
    const [stock, setStock] = useState(product.stock.toString());
    const [image, setImage] = useState<string | null>(product.image);
    const [loading, setLoading] = useState(false);

    const editProduct = useProductStore((state) => state.editProduct);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleEdit = async () => {
        if (!name || !price || !image) return;
        setLoading(true);
        try {
            const imageUrl = image.startsWith('http') || image.startsWith('file') ? image : await uploadImageToCloudinary(image);

            editProduct(product.id, {
                name,
                description,
                price: parseFloat(price),
                stock: parseInt(stock) || 0,
                image: imageUrl,
            });
            navigation.goBack();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView className="flex-1 px-6 py-6">
                <View className="mb-6">
                    <Text className="text-2xl font-bold text-slate-900">Edit Product</Text>
                </View>

                <View className="space-y-6">
                    <TouchableOpacity
                        onPress={pickImage}
                        className="h-48 w-full items-center justify-center rounded-xl bg-slate-100 overflow-hidden"
                    >
                        {image ? (
                            <Image source={{ uri: image }} className="h-full w-full" />
                        ) : (
                            <View className="items-center">
                                <Feather name="camera" size={32} color="#64748b" />
                                <Text className="mt-2 text-slate-500">Upload Product Image</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <Input label="Product Name" value={name} onChangeText={setName} />
                    <Input label="Description" value={description} onChangeText={setDescription} multiline numberOfLines={3} className="h-24 py-3" />

                    <View className="flex-row space-x-4">
                        <Input
                            label="Price"
                            placeholder="0.00"
                            keyboardType="numeric"
                            containerClassName="flex-1"
                            value={price}
                            onChangeText={setPrice}
                        />
                        <Input
                            label="Stock"
                            placeholder="0"
                            keyboardType="numeric"
                            containerClassName="flex-1"
                            value={stock}
                            onChangeText={setStock}
                        />
                    </View>

                    <Button title="Save Changes" onPress={handleEdit} loading={loading} className="mb-10" />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};
