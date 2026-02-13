import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import {
    AuthResponse,
    LoginCredentials,
    RegisterCredentials,
    ChatMessage,
    ChatResponse,
    ImageGenerationRequest,
    ImageGenerationResponse,
    EDAResult,
    TrainModelRequest,
    TrainModelResponse,
    PredictionRequest,
    PredictionResponse,
} from '@project-types/index';

// Determine base URL based on platform
const getBaseURL = (): string => {
    // For physical devices on the same network, use the laptop's local IP
    // const laptopIP = '192.168.1.13';
    const laptopIP = '192.168.0.242';
    const url = Platform.OS === 'web' ? 'http://localhost:8000' : `http://${laptopIP}:8000`;
    const finalUrl = process.env.API_BASE_URL || url;
    console.log(`[API] Base URL: ${finalUrl}`);
    return finalUrl;
};

const TOKEN_KEY = 'auth_token';

// Create axios instance
const api: AxiosInstance = axios.create({
    baseURL: getBaseURL(),
    timeout: 120000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        try {
            const token = await SecureStore.getItemAsync(TOKEN_KEY);
            if (token && config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (error) {
            console.error('Error getting token from secure store:', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Token expired or invalid - clear it
            try {
                await SecureStore.deleteItemAsync(TOKEN_KEY);
            } catch (e) {
                console.error('Error deleting token:', e);
            }
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authApi = {
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/login', {
            username: credentials.email,
            password: credentials.password,
        });
        return response.data;
    },

    register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/register', {
            username: credentials.email,
            password: credentials.password,
        });
        return response.data;
    },

    logout: async (): Promise<void> => {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
    },
};

// Chat/Text API
export const chatApi = {
    sendMessage: async (prompt: string, files?: any[]): Promise<ChatResponse> => {
        const formData = new FormData();
        formData.append('prompt', prompt);

        if (files) {
            files.forEach(file => {
                formData.append('files', file);
            });
        }

        const response = await api.post<ChatResponse>('/text/generate', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
};

// Image Generation API
export const imageApi = {
    generateImage: async (request: ImageGenerationRequest): Promise<ImageGenerationResponse> => {
        const response = await api.post<ImageGenerationResponse>('/image/generate', request);
        return response.data;
    },
};

// Data Science API
export const dataApi = {
    uploadDataset: async (file: File | Blob, filename: string): Promise<{ message: string }> => {
        const formData = new FormData();
        formData.append('file', file as any, filename);

        const response = await api.post<{ message: string }>('/data/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getEDA: async (): Promise<EDAResult> => {
        const response = await api.get<EDAResult>('/data/eda');
        return response.data;
    },

    trainModel: async (request: TrainModelRequest): Promise<TrainModelResponse> => {
        const response = await api.post<TrainModelResponse>('/data/train', request);
        return response.data;
    },

    predict: async (request: PredictionRequest): Promise<PredictionResponse> => {
        const response = await api.post<PredictionResponse>('/data/predict', request);
        return response.data;
    },
};

// Token management
export const tokenManager = {
    saveToken: async (token: string): Promise<void> => {
        if (typeof token !== 'string') {
            console.warn('[tokenManager] Attempted to save non-string token:', token);
            return;
        }
        await SecureStore.setItemAsync(TOKEN_KEY, token);
    },

    getToken: async (): Promise<string | null> => {
        return await SecureStore.getItemAsync(TOKEN_KEY);
    },

    deleteToken: async (): Promise<void> => {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
    },
};

export default api;
