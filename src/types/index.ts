export interface User {
    id: string;
    email: string;
    name?: string;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
    user?: User;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterCredentials {
    email: string;
    password: string;
    confirmPassword: string;
}

export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
}

export interface ChatMessage {
    prompt: string;
}

export interface ChatResponse {
    generated_text: string;
    response?: string;
    model?: string;
}

export interface ImageGeneration {
    id: string;
    prompt: string;
    imageUrl: string;
    timestamp: number;
}

export interface ImageGenerationRequest {
    text: string;
}

export interface ImageGenerationResponse {
    image_url?: string;
    image_base64?: string;
    prompt: string;
}

export interface Dataset {
    id: string;
    filename: string;
    uploadedAt: number;
    rows?: number;
    columns?: number;
}

export interface EDAResult {
    summary: {
        [key: string]: {
            count: number;
            mean?: number;
            std?: number;
            min?: number;
            max?: number;
        };
    };
    correlations?: {
        [key: string]: number;
    };
    columns: string[];
    preview: any[];
}

export interface ModelTraining {
    id: string;
    targetColumn: string;
    modelType: string;
    accuracy?: number;
    status: 'training' | 'completed' | 'failed';
    timestamp: number;
}

export interface TrainModelRequest {
    target_column: string;
    model_type?: string;
}

export interface TrainModelResponse {
    accuracy: number;
    feature_importance?: {
        [key: string]: number;
    };
    model_type: string;
}

export interface PredictionRequest {
    data: {
        [key: string]: any;
    };
}

export interface PredictionResponse {
    predictions: any[];
    probabilities?: number[][];
}

export interface ApiError {
    message: string;
    status?: number;
    errors?: {
        [key: string]: string[];
    };
}
