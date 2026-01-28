import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Image,
    FlatList,
    Dimensions,
    Share,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { imageApi } from '@lib/api';
import { ImageGeneration } from '@project-types/index';
import { Header } from '@components/layout/Header';
import { Button } from '@components/ui/Button';
import { Loader } from '@components/ui/Loader';
import { Card } from '@components/ui/Card';
import Toast from 'react-native-toast-message';
import { scheduleImageGenerationNotification } from '@lib/notifications';
import { MotiView } from 'moti';

const IMAGES_STORAGE_KEY = 'generated_images';
const { width } = Dimensions.get('window');
const imageSize = (width - 48) / 2;

export default function ImageScreen() {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [currentImage, setCurrentImage] = useState<ImageGeneration | null>(null);
    const [imageHistory, setImageHistory] = useState<ImageGeneration[]>([]);

    useEffect(() => {
        loadImageHistory();
    }, []);

    const loadImageHistory = async () => {
        try {
            const stored = await AsyncStorage.getItem(IMAGES_STORAGE_KEY);
            if (stored) {
                setImageHistory(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Error loading image history:', error);
        }
    };

    const saveImageHistory = async (images: ImageGeneration[]) => {
        try {
            await AsyncStorage.setItem(IMAGES_STORAGE_KEY, JSON.stringify(images));
        } catch (error) {
            console.error('Error saving image history:', error);
        }
    };

    const generateImage = async () => {
        if (!prompt.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Please enter a prompt',
            });
            return;
        }

        try {
            setIsGenerating(true);
            const response = await imageApi.generateImage({ text: prompt.trim() });

            const newImage: ImageGeneration = {
                id: Date.now().toString(),
                prompt: prompt.trim(),
                imageUrl: response.image_url || response.image_base64 || '',
                timestamp: Date.now(),
            };

            setCurrentImage(newImage);
            const updatedHistory = [newImage, ...imageHistory];
            setImageHistory(updatedHistory);
            await saveImageHistory(updatedHistory);

            // Show notification
            await scheduleImageGenerationNotification(prompt.trim());

            Toast.show({
                type: 'success',
                text1: 'Image generated!',
                text2: 'Your image is ready',
            });

            setPrompt('');
        } catch (error: any) {
            console.error('Error generating image:', error);
            Toast.show({
                type: 'error',
                text1: 'Generation failed',
                text2: error.response?.data?.detail || 'Please try again',
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const downloadImage = async (image: ImageGeneration) => {
        try {
            const { status } = await MediaLibrary.requestPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission required', 'Please grant permission to save images');
                return;
            }

            const docDir = (FileSystem as any).documentDirectory;
            if (!docDir) throw new Error('Document directory not available');
            const fileUri = docDir + `${image.id}.png`;
            await FileSystem.downloadAsync(image.imageUrl, fileUri);
            await MediaLibrary.createAssetAsync(fileUri);

            Toast.show({
                type: 'success',
                text1: 'Image saved!',
                text2: 'Check your gallery',
            });
        } catch (error) {
            console.error('Error downloading image:', error);
            Toast.show({
                type: 'error',
                text1: 'Failed to save image',
            });
        }
    };

    const shareImage = async (image: ImageGeneration) => {
        try {
            await Share.share({
                message: `Generated image: ${image.prompt}`,
                url: image.imageUrl,
            });
        } catch (error) {
            console.error('Error sharing image:', error);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header title="Image Generation" showLogout />

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                {/* Input Section */}
                <Card style={styles.inputCard}>
                    <Text style={styles.sectionTitle}>Create an Image</Text>
                    <TextInput
                        style={styles.promptInput}
                        placeholder="Describe the image you want to generate..."
                        placeholderTextColor="#94a3b8"
                        value={prompt}
                        onChangeText={setPrompt}
                        multiline
                        maxLength={500}
                    />
                    <Button
                        title={isGenerating ? 'Generating...' : 'Generate Image'}
                        onPress={generateImage}
                        loading={isGenerating}
                        icon={<Ionicons name="sparkles" size={20} color="#ffffff" />}
                    />
                </Card>

                {/* Current Image */}
                {isGenerating && (
                    <Card style={styles.loadingCard}>
                        <Loader size={60} />
                        <Text style={styles.loadingText}>Creating your masterpiece...</Text>
                    </Card>
                )}

                {currentImage && !isGenerating && (
                    <MotiView
                        from={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'timing', duration: 400 }}
                    >
                        <Card style={styles.currentImageCard}>
                            <Image source={{ uri: currentImage.imageUrl }} style={styles.currentImage} />
                            <Text style={styles.currentImagePrompt}>{currentImage.prompt}</Text>
                            <View style={styles.imageActions}>
                                <TouchableOpacity
                                    style={styles.actionButton}
                                    onPress={() => downloadImage(currentImage)}
                                >
                                    <Ionicons name="download-outline" size={24} color="#3b82f6" />
                                    <Text style={styles.actionText}>Download</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.actionButton}
                                    onPress={() => shareImage(currentImage)}
                                >
                                    <Ionicons name="share-outline" size={24} color="#3b82f6" />
                                    <Text style={styles.actionText}>Share</Text>
                                </TouchableOpacity>
                            </View>
                        </Card>
                    </MotiView>
                )}

                {/* Image History */}
                {imageHistory.length > 0 && (
                    <View style={styles.historySection}>
                        <Text style={styles.sectionTitle}>History</Text>
                        <FlatList
                            data={imageHistory}
                            keyExtractor={(item) => item.id}
                            numColumns={2}
                            scrollEnabled={false}
                            columnWrapperStyle={styles.historyRow}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.historyItem}
                                    onPress={() => setCurrentImage(item)}
                                >
                                    <Image source={{ uri: item.imageUrl }} style={styles.historyImage} />
                                    <Text style={styles.historyPrompt} numberOfLines={2}>
                                        {item.prompt}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                )}

                {imageHistory.length === 0 && !currentImage && !isGenerating && (
                    <View style={styles.emptyState}>
                        <Ionicons name="images-outline" size={80} color="#cbd5e1" />
                        <Text style={styles.emptyTitle}>No images yet</Text>
                        <Text style={styles.emptySubtitle}>
                            Generate your first AI-powered image above
                        </Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
    },
    inputCard: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 12,
    },
    promptInput: {
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        padding: 12,
        fontSize: 16,
        color: '#1e293b',
        minHeight: 80,
        marginBottom: 16,
        textAlignVertical: 'top',
    },
    loadingCard: {
        alignItems: 'center',
        paddingVertical: 40,
        marginBottom: 16,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#64748b',
        fontStyle: 'italic',
    },
    currentImageCard: {
        marginBottom: 16,
    },
    currentImage: {
        width: '100%',
        height: 300,
        borderRadius: 12,
        marginBottom: 12,
    },
    currentImagePrompt: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 12,
    },
    imageActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    actionText: {
        marginLeft: 8,
        fontSize: 16,
        fontWeight: '600',
        color: '#3b82f6',
    },
    historySection: {
        marginTop: 8,
    },
    historyRow: {
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    historyItem: {
        width: imageSize,
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    historyImage: {
        width: '100%',
        height: imageSize - 16,
        borderRadius: 8,
        marginBottom: 8,
    },
    historyPrompt: {
        fontSize: 12,
        color: '#64748b',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1e293b',
        marginTop: 16,
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 14,
        color: '#64748b',
        textAlign: 'center',
    },
});
