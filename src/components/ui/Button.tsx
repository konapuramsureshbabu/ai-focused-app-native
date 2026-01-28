import React from 'react';
import {
    TouchableOpacity,
    Text,
    ActivityIndicator,
    TouchableOpacityProps,
    ViewStyle,
    TextStyle,
} from 'react-native';
import { MotiView } from 'moti';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    loading?: boolean;
    icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    title,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled,
    icon,
    style,
    ...props
}) => {
    const getButtonStyle = (): ViewStyle => {
        const baseStyle: ViewStyle = {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 12,
        };

        // Size styles
        const sizeStyles: Record<string, ViewStyle> = {
            sm: { paddingVertical: 8, paddingHorizontal: 16 },
            md: { paddingVertical: 12, paddingHorizontal: 24 },
            lg: { paddingVertical: 16, paddingHorizontal: 32 },
        };

        // Variant styles
        const variantStyles: Record<string, ViewStyle> = {
            primary: {
                backgroundColor: disabled ? '#94a3b8' : '#3b82f6',
            },
            secondary: {
                backgroundColor: disabled ? '#e2e8f0' : '#64748b',
            },
            outline: {
                backgroundColor: 'transparent',
                borderWidth: 2,
                borderColor: disabled ? '#cbd5e1' : '#3b82f6',
            },
            ghost: {
                backgroundColor: 'transparent',
            },
        };

        return {
            ...baseStyle,
            ...sizeStyles[size],
            ...variantStyles[variant],
        };
    };

    const getTextStyle = (): TextStyle => {
        const baseStyle: TextStyle = {
            fontWeight: '600',
            textAlign: 'center',
        };

        const sizeStyles: Record<string, TextStyle> = {
            sm: { fontSize: 14 },
            md: { fontSize: 16 },
            lg: { fontSize: 18 },
        };

        const variantStyles: Record<string, TextStyle> = {
            primary: { color: '#ffffff' },
            secondary: { color: '#ffffff' },
            outline: { color: disabled ? '#cbd5e1' : '#3b82f6' },
            ghost: { color: disabled ? '#cbd5e1' : '#3b82f6' },
        };

        return {
            ...baseStyle,
            ...sizeStyles[size],
            ...variantStyles[variant],
        };
    };

    return (
        <MotiView
            from={{ scale: 1 }}
            animate={{ scale: disabled ? 1 : 1 }}
            transition={{ type: 'timing', duration: 150 }}
        >
            <TouchableOpacity
                style={[getButtonStyle(), style]}
                disabled={disabled || loading}
                activeOpacity={0.7}
                {...props}
            >
                {loading ? (
                    <ActivityIndicator
                        color={variant === 'primary' || variant === 'secondary' ? '#ffffff' : '#3b82f6'}
                        size="small"
                    />
                ) : (
                    <>
                        {icon && <>{icon}</>}
                        <Text style={[getTextStyle(), icon ? { marginLeft: 8 } : null]}>{title}</Text>
                    </>
                )}
            </TouchableOpacity>
        </MotiView>
    );
};
