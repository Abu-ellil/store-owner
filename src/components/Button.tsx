import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { cn } from '../lib/utils';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    className?: string;
    loading?: boolean;
    disabled?: boolean;
}

export const Button = ({
    title,
    onPress,
    variant = 'primary',
    className,
    loading,
    disabled,
}: ButtonProps) => {
    const baseStyles = 'h-12 rounded-xl items-center justify-center px-6';
    const variantStyles = {
        primary: 'bg-indigo-600',
        secondary: 'bg-slate-100',
        outline: 'border border-slate-200 bg-transparent',
        ghost: 'bg-transparent',
    };
    const textStyles = {
        primary: 'text-white font-semibold',
        secondary: 'text-slate-900 font-semibold',
        outline: 'text-slate-900 font-semibold',
        ghost: 'text-slate-600 font-semibold',
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading}
            className={cn(
                baseStyles,
                variantStyles[variant],
                disabled && 'opacity-50',
                className
            )}
        >
            {loading ? (
                <ActivityIndicator color={variant === 'primary' ? 'white' : 'black'} />
            ) : (
                <Text className={cn(textStyles[variant])}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};
