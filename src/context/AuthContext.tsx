import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';
import { authApi, tokenManager } from '@lib/api';
import { User, LoginCredentials, RegisterCredentials } from '@project-types/index';
import Toast from 'react-native-toast-message';

const formatErrorMessage = (error: any): string => {
    const detail = error.response?.data?.detail;
    if (!detail) return 'An unexpected error occurred. Please try again.';

    if (typeof detail === 'string') return detail;

    if (Array.isArray(detail)) {
        return detail.map(err => err.msg || JSON.stringify(err)).join(', ');
    }

    return JSON.stringify(detail);
};

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    register: (credentials: RegisterCredentials) => Promise<void>;
    logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Check for existing token on mount
    useEffect(() => {
        checkAuthStatus();
    }, []);

    const checkAuthStatus = async () => {
        try {
            const token = await tokenManager.getToken();
            if (token) {
                // Token exists, user is authenticated
                // In a real app, you might want to validate the token with the backend
                setUser({ id: '1', email: 'user@example.com' }); // Placeholder
            }
        } catch (error) {
            console.error('Error checking auth status:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (credentials: LoginCredentials) => {
        try {
            setIsLoading(true);
            const response = await authApi.login(credentials);

            // Save token
            await tokenManager.saveToken(response.access_token);

            // Set user
            setUser(response.user || { id: '1', email: credentials.email });

            Toast.show({
                type: 'success',
                text1: 'Welcome back!',
                text2: 'You have successfully logged in.',
            });
        } catch (error: any) {
            console.error('Login error:', error);
            Toast.show({
                type: 'error',
                text1: 'Login Failed',
                text2: formatErrorMessage(error),
            });
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (credentials: RegisterCredentials) => {
        try {
            setIsLoading(true);

            // Validate passwords match
            if (credentials.password !== credentials.confirmPassword) {
                Toast.show({
                    type: 'error',
                    text1: 'Registration Failed',
                    text2: 'Passwords do not match.',
                });
                throw new Error('Passwords do not match');
            }

            const response = await authApi.register(credentials);

            // Save token if returned (auto-login support)
            if (response.access_token && typeof response.access_token === 'string') {
                await tokenManager.saveToken(response.access_token);
                // Set user if we have a token
                setUser(response.user || { id: '1', email: credentials.email });
            }

            Toast.show({
                type: 'success',
                text1: 'Account Created!',
                text2: response.access_token
                    ? 'Welcome to AI Focused App.'
                    : 'Please sign in with your new account.',
            });
        } catch (error: any) {
            console.error('Registration error:', error);
            Toast.show({
                type: 'error',
                text1: 'Registration Failed',
                text2: formatErrorMessage(error),
            });
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        try {
            await authApi.logout();
            setUser(null);
            Toast.show({
                type: 'info',
                text1: 'Logged Out',
                text2: 'You have been successfully logged out.',
            });
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
};
