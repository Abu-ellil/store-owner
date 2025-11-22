import { useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useStoreStore } from '../../store/useStoreStore';
import { uploadImageToCloudinary } from '../../services/cloudinary';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Feather } from '@expo/vector-icons';

export const ApplyStoreScreen = () => {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [bio, setBio] = useState('');
    const [category, setCategory] = useState('');
    const [image, setImage] = useState<string | null>(null);
    const [ownerIdImage, setOwnerIdImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const applyForStore = useStoreStore((state) => state.applyForStore);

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
        if (!name || !address || !bio || !category || !image || !ownerIdImage) return;
        setLoading(true);
        try {
            const imageUrl = await uploadImageToCloudinary(image);
            const ownerIdUrl = await uploadImageToCloudinary(ownerIdImage);

            await applyForStore({
                name,
                address,
                bio,
                category,
                image: imageUrl,
                ownerIdImage: ownerIdUrl,
                gpsLocation: { lat: 0, lng: 0 }, // Mock location
                ownerId: '1', // Mock owner ID
            });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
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
                    <Input label="Bio" value={bio} onChangeText={setBio} multiline numberOfLines={3} className="h-24 py-3" />

                    <View>
                        <Input label="Address" value={address} onChangeText={setAddress} />
                        <Button
                            title="Get GPS Location"
                            variant="outline"
                            className="mt-2"
                            onPress={() => alert('Location fetched!')}
                        />
                    </View>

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

                    <Button title="Submit Application" onPress={handleApply} loading={loading} className="mb-10" />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};
