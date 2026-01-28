import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@hooks/useAuth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HeaderProps {
    title: string;
    showBack?: boolean;
    showLogout?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
    title,
    showBack = false,
    showLogout = false,
}) => {
    const router = useRouter();
    const { logout, user } = useAuth();
    const insets = useSafeAreaInsets();

    const handleLogout = async () => {
        await logout();
        router.replace('/(auth)/login');
    };

    return (
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
            <View style={styles.content}>
                {showBack ? (
                    <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
                        <Ionicons name="arrow-back" size={24} color="#1e293b" />
                    </TouchableOpacity>
                ) : (
                    <View style={styles.iconButton} />
                )}

                <Text style={styles.title}>{title}</Text>

                {showLogout ? (
                    <TouchableOpacity onPress={handleLogout} style={styles.iconButton}>
                        <Ionicons name="log-out-outline" size={24} color="#ef4444" />
                    </TouchableOpacity>
                ) : user ? (
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {user.email?.charAt(0).toUpperCase() || 'U'}
                        </Text>
                    </View>
                ) : (
                    <View style={styles.iconButton} />
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1e293b',
        flex: 1,
        textAlign: 'center',
    },
    iconButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#3b82f6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '600',
    },
});
