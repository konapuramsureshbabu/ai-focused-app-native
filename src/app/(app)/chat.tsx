import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { chatApi } from '@lib/api';
import { Message } from '@project-types/index';
import { ChatBubble } from '@components/ui/ChatBubble';
import { Header } from '@components/layout/Header';
import Toast from 'react-native-toast-message';

const MESSAGES_STORAGE_KEY = 'chat_messages';

export default function ChatScreen() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    // Load messages from storage on mount
    useEffect(() => {
        loadMessages();
    }, []);

    const loadMessages = async () => {
        try {
            const stored = await AsyncStorage.getItem(MESSAGES_STORAGE_KEY);
            if (stored) {
                setMessages(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    };

    const saveMessages = async (newMessages: Message[]) => {
        try {
            await AsyncStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(newMessages));
        } catch (error) {
            console.error('Error saving messages:', error);
        }
    };

    const sendMessage = async () => {
        if (!inputText.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: inputText.trim(),
            timestamp: Date.now(),
        };

        const updatedMessages = [...messages, userMessage];
        setMessages(updatedMessages);
        setInputText('');
        setIsTyping(true);

        // Scroll to bottom
        setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);

        try {
            setIsLoading(true);
            const response = await chatApi.sendMessage(userMessage.content);

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response.generated_text || response.response || 'No response',
                timestamp: Date.now(),
            };

            const finalMessages = [...updatedMessages, assistantMessage];
            setMessages(finalMessages);
            await saveMessages(finalMessages);

            // Scroll to bottom
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        } catch (error: any) {
            console.error('Error sending message:', error);
            Toast.show({
                type: 'error',
                text1: 'Failed to send message',
                text2: error.response?.data?.detail || 'Please try again',
            });

            // Remove user message on error
            setMessages(messages);
        } finally {
            setIsLoading(false);
            setIsTyping(false);
        }
    };

    const clearChat = async () => {
        setMessages([]);
        await AsyncStorage.removeItem(MESSAGES_STORAGE_KEY);
        Toast.show({
            type: 'info',
            text1: 'Chat cleared',
        });
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header title="AI Chat" showLogout />

            <View style={styles.content}>
                {messages.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="chatbubbles-outline" size={80} color="#cbd5e1" />
                        <Text style={styles.emptyTitle}>Start a conversation</Text>
                        <Text style={styles.emptySubtitle}>
                            Ask me anything about your documents or general questions
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item, index }) => (
                            <ChatBubble message={item} index={index} />
                        )}
                        contentContainerStyle={styles.messageList}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    />
                )}

                {isTyping && (
                    <View style={styles.typingIndicator}>
                        <ActivityIndicator size="small" color="#3b82f6" />
                        <Text style={styles.typingText}>AI is typing...</Text>
                    </View>
                )}
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View style={styles.inputContainer}>
                    {messages.length > 0 && (
                        <TouchableOpacity onPress={clearChat} style={styles.clearButton}>
                            <Ionicons name="trash-outline" size={20} color="#ef4444" />
                        </TouchableOpacity>
                    )}

                    <TextInput
                        style={styles.input}
                        placeholder="Type your message..."
                        placeholderTextColor="#94a3b8"
                        value={inputText}
                        onChangeText={setInputText}
                        multiline
                        maxLength={1000}
                    />

                    <TouchableOpacity
                        onPress={sendMessage}
                        disabled={!inputText.trim() || isLoading}
                        style={[
                            styles.sendButton,
                            (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
                        ]}
                    >
                        <Ionicons
                            name="send"
                            size={20}
                            color={!inputText.trim() || isLoading ? '#cbd5e1' : '#ffffff'}
                        />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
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
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1e293b',
        marginTop: 16,
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center',
    },
    messageList: {
        paddingVertical: 16,
    },
    typingIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    typingText: {
        marginLeft: 8,
        color: '#64748b',
        fontSize: 14,
        fontStyle: 'italic',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
    },
    clearButton: {
        padding: 8,
        marginRight: 8,
        marginBottom: 4,
    },
    input: {
        flex: 1,
        backgroundColor: '#f1f5f9',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        fontSize: 16,
        color: '#1e293b',
        maxHeight: 100,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#3b82f6',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 8,
        marginBottom: 4,
    },
    sendButtonDisabled: {
        backgroundColor: '#e2e8f0',
    },
});
