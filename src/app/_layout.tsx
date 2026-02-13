import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { AuthProvider } from '@context/AuthContext';
import { useAuth } from '@hooks/useAuth';
import Toast from 'react-native-toast-message';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { requestNotificationPermissions } from '@lib/notifications';
import '../global.css';

// Keep splash screen visible while we check auth
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
    const { isAuthenticated, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();
    const navigationState = useRootNavigationState();

    useEffect(() => {
        if (isLoading || !navigationState?.key) return;

        const inAuthGroup = segments[0] === '(auth)';

        if (!isAuthenticated && !inAuthGroup) {
            // Redirect to login if not authenticated
            router.replace('/(auth)/login');
        } else if (isAuthenticated && inAuthGroup) {
            // Redirect to app if authenticated
            router.replace('/(app)');
        }

        // Hide splash screen once auth is determined and navigation is ready
        SplashScreen.hideAsync();
    }, [isAuthenticated, isLoading, segments, navigationState?.key]);

    useEffect(() => {
        // Request notification permissions on mount
        requestNotificationPermissions();
    }, []);

    return (
        <>
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(app)" />
            </Stack>
            <Toast />
        </>
    );
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
                <AuthProvider>
                    <StatusBar style="auto" />
                    <RootLayoutNav />
                </AuthProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}
