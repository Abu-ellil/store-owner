import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';

export const RegisterScreen = ({ navigation }: any) => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const register = useAuthStore((state) => state.register);
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!firstName || !lastName || !phone) return;
        setLoading(true);
        try {
            await register(firstName, lastName, phone);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1 justify-center px-6"
            >
                <View className="mb-8">
                    <Text className="text-3xl font-bold text-slate-900">Create Account</Text>
                    <Text className="mt-2 text-slate-600">
                        Join us to manage your store efficiently.
                    </Text>
                </View>

                <View className="space-y-4">
                    <View className="flex-row space-x-4">
                        <Input
                            label="First Name"
                            placeholder="John"
                            containerClassName="flex-1"
                            value={firstName}
                            onChangeText={setFirstName}
                        />
                        <Input
                            label="Last Name"
                            placeholder="Doe"
                            containerClassName="flex-1"
                            value={lastName}
                            onChangeText={setLastName}
                        />
                    </View>

                    <Input
                        label="Phone Number"
                        placeholder="+1 234 567 8900"
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={setPhone}
                    />

                    <Button title="Create Account" onPress={handleRegister} loading={loading} />

                    <Button
                        title="Already have an account?"
                        variant="ghost"
                        onPress={() => navigation.goBack()}
                    />
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};
