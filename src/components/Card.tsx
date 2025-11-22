import { View, ViewProps } from 'react-native';
import { cn } from '../lib/utils';

export const Card = ({ className, children, ...props }: ViewProps) => {
    return (
        <View
            className={cn(
                'rounded-xl border border-slate-200 bg-white p-4 shadow-sm',
                className
            )}
            {...props}
        >
            {children}
        </View>
    );
};
