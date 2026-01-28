import { Platform } from 'react-native';

/**
 * Dynamically require expo-notifications to avoid loud errors in Expo Go
 * when running on Android SDK 53+ where it's not supported.
 */
const getNotifications = () => {
    // skip expo-notifications on Android if running in Expo Go (SDK 53+)
    // to avoid the loud error/crash.
    if (Platform.OS === 'android') {
        const Constants = require('expo-constants').default;
        if (Constants.appOwnership === 'expo') {
            return null;
        }
    }

    try {
        return require('expo-notifications');
    } catch (e) {
        return null;
    }
};

// Configure notification handler
const initNotifications = () => {
    const Notifications = getNotifications();
    if (!Notifications) return;

    try {
        Notifications.setNotificationHandler({
            handleNotification: async () => ({
                shouldShowAlert: true,
                shouldPlaySound: true,
                shouldSetBadge: false,
            }),
        });
    } catch (e) {
        console.warn('Error setting notification handler:', e);
    }
};

// Initialize handler
initNotifications();

export const requestNotificationPermissions = async (): Promise<boolean> => {
    const Notifications = getNotifications();
    if (!Notifications) return false;

    try {
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#3b82f6',
            });
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        return finalStatus === 'granted';
    } catch (e) {
        console.warn('Error requesting notification permissions:', e);
        return false;
    }
};

export const scheduleImageGenerationNotification = async (prompt: string): Promise<void> => {
    const Notifications = getNotifications();
    if (!Notifications) return;

    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: '🎨 Image Ready!',
                body: `Your image for "${prompt.substring(0, 50)}${prompt.length > 50 ? '...' : ''}" is ready!`,
                data: { type: 'image_generation', prompt },
            },
            trigger: null, // Show immediately
        });
    } catch (e) {
        console.warn('Error scheduling notification:', e);
    }
};

export const scheduleModelTrainingNotification = async (accuracy: number): Promise<void> => {
    const Notifications = getNotifications();
    if (!Notifications) return;

    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: '🤖 Model Training Complete!',
                body: `Your model has been trained with ${(accuracy * 100).toFixed(2)}% accuracy.`,
                data: { type: 'model_training', accuracy },
            },
            trigger: null,
        });
    } catch (e) {
        console.warn('Error scheduling notification:', e);
    }
};

export const scheduleDataUploadNotification = async (filename: string): Promise<void> => {
    const Notifications = getNotifications();
    if (!Notifications) return;

    try {
        await Notifications.scheduleNotificationAsync({
            content: {
                title: '📊 Dataset Uploaded!',
                body: `${filename} has been successfully uploaded and processed.`,
                data: { type: 'data_upload', filename },
            },
            trigger: null,
        });
    } catch (e) {
        console.warn('Error scheduling notification:', e);
    }
};
