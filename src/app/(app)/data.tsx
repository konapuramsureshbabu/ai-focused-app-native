import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { dataApi } from '@lib/api';
import { Dataset, EDAResult, TrainModelResponse } from '@project-types/index';
import { Header } from '@components/layout/Header';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import Toast from 'react-native-toast-message';
import {
    scheduleDataUploadNotification,
    scheduleModelTrainingNotification,
} from '@lib/notifications';

type TabType = 'upload' | 'eda' | 'train' | 'predict';

export default function DataScreen() {
    const [activeTab, setActiveTab] = useState<TabType>('upload');
    const [dataset, setDataset] = useState<Dataset | null>(null);
    const [edaResult, setEdaResult] = useState<EDAResult | null>(null);
    const [modelResult, setModelResult] = useState<TrainModelResponse | null>(null);
    const [targetColumn, setTargetColumn] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [predictionInput, setPredictionInput] = useState('{}');
    const [predictionResult, setPredictionResult] = useState<any>(null);

    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: 'text/csv',
                copyToCacheDirectory: true,
            });

            if (result.canceled) return;

            const file = result.assets[0];
            setIsLoading(true);

            // Create FormData and upload
            const formData = new FormData();
            formData.append('file', {
                uri: file.uri,
                name: file.name,
                type: 'text/csv',
            } as any);

            await dataApi.uploadDataset(file as any, file.name);

            setDataset({
                id: Date.now().toString(),
                filename: file.name,
                uploadedAt: Date.now(),
            });

            await scheduleDataUploadNotification(file.name);

            Toast.show({
                type: 'success',
                text1: 'Dataset uploaded!',
                text2: file.name,
            });

            // Automatically fetch EDA
            await fetchEDA();
            setActiveTab('eda');
        } catch (error: any) {
            console.error('Error uploading dataset:', error);
            Toast.show({
                type: 'error',
                text1: 'Upload failed',
                text2: error.response?.data?.detail || 'Please try again',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const fetchEDA = async () => {
        try {
            setIsLoading(true);
            const result = await dataApi.getEDA();
            setEdaResult(result);
        } catch (error: any) {
            console.error('Error fetching EDA:', error);
            Toast.show({
                type: 'error',
                text1: 'EDA failed',
                text2: error.response?.data?.detail || 'Please upload a dataset first',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const trainModel = async () => {
        if (!targetColumn.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Please enter target column',
            });
            return;
        }

        try {
            setIsLoading(true);
            const result = await dataApi.trainModel({
                target_column: targetColumn.trim(),
                model_type: 'RandomForest',
            });

            setModelResult(result);
            await scheduleModelTrainingNotification(result.accuracy);

            Toast.show({
                type: 'success',
                text1: 'Model trained!',
                text2: `Accuracy: ${(result.accuracy * 100).toFixed(2)}%`,
            });
        } catch (error: any) {
            console.error('Error training model:', error);
            Toast.show({
                type: 'error',
                text1: 'Training failed',
                text2: error.response?.data?.detail || 'Please check your target column',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const makePrediction = async () => {
        try {
            setIsLoading(true);
            const data = JSON.parse(predictionInput);
            const result = await dataApi.predict({ data });
            setPredictionResult(result);

            Toast.show({
                type: 'success',
                text1: 'Prediction complete!',
            });
        } catch (error: any) {
            console.error('Error making prediction:', error);
            Toast.show({
                type: 'error',
                text1: 'Prediction failed',
                text2: error.response?.data?.detail || 'Invalid input format',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'upload':
                return (
                    <Card>
                        <Text style={styles.cardTitle}>Upload Dataset</Text>
                        <Text style={styles.cardDescription}>
                            Upload a CSV file to analyze and train models
                        </Text>

                        {dataset && (
                            <View style={styles.datasetInfo}>
                                <Ionicons name="document-text" size={24} color="#3b82f6" />
                                <View style={styles.datasetDetails}>
                                    <Text style={styles.datasetName}>{dataset.filename}</Text>
                                    <Text style={styles.datasetDate}>
                                        {new Date(dataset.uploadedAt).toLocaleString()}
                                    </Text>
                                </View>
                            </View>
                        )}

                        <Button
                            title="Choose CSV File"
                            onPress={pickDocument}
                            loading={isLoading}
                            icon={<Ionicons name="cloud-upload-outline" size={20} color="#ffffff" />}
                        />
                    </Card>
                );

            case 'eda':
                return (
                    <Card>
                        <Text style={styles.cardTitle}>Exploratory Data Analysis</Text>

                        {isLoading ? (
                            <ActivityIndicator size="large" color="#3b82f6" style={styles.loader} />
                        ) : edaResult ? (
                            <ScrollView style={styles.edaContent}>
                                <Text style={styles.sectionTitle}>Dataset Overview</Text>
                                <Text style={styles.infoText}>Columns: {edaResult.columns.length}</Text>
                                <Text style={styles.infoText}>Rows: {edaResult.preview.length}</Text>

                                <Text style={styles.sectionTitle}>Columns</Text>
                                {edaResult.columns.map((col, idx) => (
                                    <Text key={idx} style={styles.columnText}>
                                        • {col}
                                    </Text>
                                ))}

                                <Text style={styles.sectionTitle}>Preview (First 5 Rows)</Text>
                                <ScrollView horizontal>
                                    <View style={styles.table}>
                                        {edaResult.preview.slice(0, 5).map((row, idx) => (
                                            <View key={idx} style={styles.tableRow}>
                                                <Text style={styles.tableCell}>{JSON.stringify(row)}</Text>
                                            </View>
                                        ))}
                                    </View>
                                </ScrollView>

                                {edaResult.summary && (
                                    <>
                                        <Text style={styles.sectionTitle}>Statistical Summary</Text>
                                        <Text style={styles.infoText}>
                                            {JSON.stringify(edaResult.summary, null, 2)}
                                        </Text>
                                    </>
                                )}
                            </ScrollView>
                        ) : (
                            <Text style={styles.emptyText}>No EDA data available. Upload a dataset first.</Text>
                        )}
                    </Card>
                );

            case 'train':
                return (
                    <Card>
                        <Text style={styles.cardTitle}>Train Model</Text>
                        <Text style={styles.cardDescription}>
                            Train a RandomForest classifier on your dataset
                        </Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Target column name"
                            placeholderTextColor="#94a3b8"
                            value={targetColumn}
                            onChangeText={setTargetColumn}
                        />

                        <Button
                            title="Train Model"
                            onPress={trainModel}
                            loading={isLoading}
                            icon={<Ionicons name="flash" size={20} color="#ffffff" />}
                            style={styles.trainButton}
                        />

                        {modelResult && (
                            <View style={styles.modelResults}>
                                <Text style={styles.resultTitle}>Training Complete!</Text>
                                <View style={styles.accuracyCard}>
                                    <Text style={styles.accuracyLabel}>Accuracy</Text>
                                    <Text style={styles.accuracyValue}>
                                        {(modelResult.accuracy * 100).toFixed(2)}%
                                    </Text>
                                </View>

                                {modelResult.feature_importance && (
                                    <>
                                        <Text style={styles.sectionTitle}>Feature Importance</Text>
                                        {Object.entries(modelResult.feature_importance).map(([feature, importance]) => (
                                            <View key={feature} style={styles.featureRow}>
                                                <Text style={styles.featureName}>{feature}</Text>
                                                <Text style={styles.featureValue}>{importance.toFixed(4)}</Text>
                                            </View>
                                        ))}
                                    </>
                                )}
                            </View>
                        )}
                    </Card>
                );

            case 'predict':
                return (
                    <Card>
                        <Text style={styles.cardTitle}>Make Predictions</Text>
                        <Text style={styles.cardDescription}>
                            Enter data in JSON format to get predictions
                        </Text>

                        <TextInput
                            style={[styles.input, styles.jsonInput]}
                            placeholder='{"feature1": value1, "feature2": value2}'
                            placeholderTextColor="#94a3b8"
                            value={predictionInput}
                            onChangeText={setPredictionInput}
                            multiline
                        />

                        <Button
                            title="Predict"
                            onPress={makePrediction}
                            loading={isLoading}
                            icon={<Ionicons name="analytics" size={20} color="#ffffff" />}
                        />

                        {predictionResult && (
                            <View style={styles.predictionResults}>
                                <Text style={styles.resultTitle}>Prediction Results</Text>
                                <Text style={styles.predictionText}>
                                    {JSON.stringify(predictionResult, null, 2)}
                                </Text>
                            </View>
                        )}
                    </Card>
                );
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Header title="Data Science" showLogout />

            <View style={styles.tabs}>
                {(['upload', 'eda', 'train', 'predict'] as TabType[]).map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.activeTab]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                            {tab.toUpperCase()}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                {renderTabContent()}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    tabs: {
        flexDirection: 'row',
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: '#3b82f6',
    },
    tabText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#94a3b8',
    },
    activeTabText: {
        color: '#3b82f6',
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 8,
    },
    cardDescription: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 16,
    },
    datasetInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f1f5f9',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
    },
    datasetDetails: {
        marginLeft: 12,
        flex: 1,
    },
    datasetName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
    },
    datasetDate: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    loader: {
        marginVertical: 40,
    },
    edaContent: {
        maxHeight: 500,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1e293b',
        marginTop: 16,
        marginBottom: 8,
    },
    infoText: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 4,
    },
    columnText: {
        fontSize: 14,
        color: '#475569',
        marginBottom: 4,
    },
    table: {
        marginTop: 8,
    },
    tableRow: {
        padding: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    tableCell: {
        fontSize: 12,
        color: '#475569',
    },
    emptyText: {
        fontSize: 14,
        color: '#94a3b8',
        textAlign: 'center',
        marginVertical: 40,
    },
    input: {
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        padding: 12,
        fontSize: 16,
        color: '#1e293b',
        marginBottom: 16,
    },
    jsonInput: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    trainButton: {
        marginBottom: 16,
    },
    modelResults: {
        marginTop: 16,
    },
    resultTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#10b981',
        marginBottom: 12,
    },
    accuracyCard: {
        backgroundColor: '#ecfdf5',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 16,
    },
    accuracyLabel: {
        fontSize: 14,
        color: '#059669',
        marginBottom: 4,
    },
    accuracyValue: {
        fontSize: 32,
        fontWeight: '800',
        color: '#10b981',
    },
    featureRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    featureName: {
        fontSize: 14,
        color: '#475569',
    },
    featureValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
    },
    predictionResults: {
        marginTop: 16,
        backgroundColor: '#f1f5f9',
        padding: 16,
        borderRadius: 12,
    },
    predictionText: {
        fontSize: 14,
        color: '#475569',
        fontFamily: 'monospace',
    },
});
