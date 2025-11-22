import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Button } from '../../components/Button';
import { useStoreStore } from '../../store/useStoreStore';

export const WaitingForApprovalScreen = () => {
    const updateStoreStatus = useStoreStore((state) => state.updateStoreStatus);

    return (
        <SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
            <View className="items-center space-y-4">
                <View className="h-24 w-24 items-center justify-center rounded-full bg-amber-100">
                    <Feather name="clock" size={48} color="#d97706" />
                </View>
                <Text className="text-2xl font-bold text-slate-900 text-center">
                    Waiting for Approval
                </Text>
                <Text className="text-center text-slate-600">
                    Your application is currently under review. We will notify you once it's approved.
                </Text>
            </View>

            {/* Dev only button to simulate approval */}
            <Button
                title="Simulate Admin Approval"
                variant="outline"
                className="mt-12 w-full"
                onPress={() => updateStoreStatus('approved')}
            />
        </SafeAreaView>
    );
};
