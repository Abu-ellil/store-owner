import { TextInput, View, Text, TextInputProps } from 'react-native';
import { cn } from '../lib/utils';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerClassName?: string;
}

export const Input = ({
    label,
    error,
    containerClassName,
    className,
    ...props
}: InputProps) => {
    return (
        <View className={cn('space-y-2', containerClassName)}>
            {label && <Text className="text-sm font-medium text-slate-700">{label}</Text>}
            <TextInput
                className={cn(
                    'h-12 rounded-xl border border-slate-200 bg-white px-4 text-slate-900',
                    'focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600',
                    error && 'border-red-500',
                    className
                )}
                placeholderTextColor="#94a3b8"
                {...props}
            />
            {error && <Text className="text-xs text-red-500">{error}</Text>}
        </View>
    );
};
