import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';

export const LoginScreen = ({ navigation }: any) => {
    const [phone, setPhone] = useState('');
    const login = useAuthStore((state) => state.login);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!phone) return;
        setLoading(true);
        try {
            await login(phone);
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
                    <Text className="text-3xl font-bold text-slate-900">Welcome back</Text>
                    <Text className="mt-2 text-slate-600">
                        Enter your phone number to sign in to your store manager account.
                    </Text>
                </View>

                <View className="space-y-4">
                    <Input
                        label="Phone Number"
                        placeholder="+1 234 567 8900"
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={setPhone}
                    />

                    <Button title="Sign In" onPress={handleLogin} loading={loading} />

                    <Button
                        title="Create an account"
                        variant="ghost"
                        onPress={() => navigation.navigate('Register')}
                    />
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};
