import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { addCustomer } from '../api';

const AddCustomerScreen = ({ navigation }) => {
    const [accountNumber, setAccountNumber] = useState('');
    const [issueDate, setIssueDate] = useState('');
    const [interestRate, setInterestRate] = useState('');
    const [tenure, setTenure] = useState('');
    const [emiDue, setEmiDue] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!accountNumber || !issueDate || !interestRate || !tenure || !emiDue) {
            Alert.alert('Incomplete Form', 'Please fill in all the required fields to register the customer.');
            return;
        }

        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(issueDate)) {
            Alert.alert('Invalid Date', 'Please use YYYY-MM-DD format (e.g., 2024-05-20).');
            return;
        }

        setLoading(true);
        try {
            await addCustomer({
                account_number: accountNumber.toUpperCase(),
                issue_date: issueDate,
                interest_rate: parseFloat(interestRate),
                tenure: parseInt(tenure),
                emi_due: parseFloat(emiDue),
            });
            Alert.alert('Success', `Account ${accountNumber.toUpperCase()} has been created.`, [
                { text: 'Great', onPress: () => navigation.navigate('Dashboard') },
            ]);
        } catch (err) {
            const msg = err.response?.data?.detail || 'Could not save record. Check your connection.';
            Alert.alert('Error', msg);
        } finally {
            setLoading(false);
        }
    };

    const InputField = ({ label, value, onChange, placeholder, icon, keyboard = 'default', autoCap = 'none' }) => (
        <View style={styles.inputWrapper}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.inputContainer}>
                <Ionicons name={icon} size={18} color="#94A3B8" style={{ marginRight: 12 }} />
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor="#64748B"
                    value={value}
                    onChangeText={onChange}
                    keyboardType={keyboard}
                    autoCapitalize={autoCap}
                />
            </View>
        </View>
    );

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <LinearGradient colors={['#0F172A', '#1E293B']} style={styles.gradient}>
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.headerBox}>
                        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                            <Ionicons name="arrow-back" size={24} color="white" />
                        </TouchableOpacity>
                        <Text style={styles.header}>New Registration</Text>
                    </View>

                    <Text style={styles.subtext}>Enter customer loan details to initialize their account.</Text>

                    <View style={styles.formCard}>
                        <InputField
                            label="Account Number"
                            icon="card-outline"
                            placeholder="e.g. ACC1005"
                            value={accountNumber}
                            onChange={setAccountNumber}
                            autoCap="characters"
                        />

                        <InputField
                            label="Issue Date (YYYY-MM-DD)"
                            icon="calendar-outline"
                            placeholder="2024-01-01"
                            value={issueDate}
                            onChange={setIssueDate}
                        />

                        <View style={styles.row}>
                            <View style={{ flex: 1, marginRight: 15 }}>
                                <InputField
                                    label="Interest (%)"
                                    icon="trending-up-outline"
                                    placeholder="12.5"
                                    value={interestRate}
                                    onChange={setInterestRate}
                                    keyboard="decimal-pad"
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <InputField
                                    label="Tenure (Mo)"
                                    icon="timer-outline"
                                    placeholder="24"
                                    value={tenure}
                                    onChange={setTenure}
                                    keyboard="numeric"
                                />
                            </View>
                        </View>

                        <InputField
                            label="EMI Due Amount (₹)"
                            icon="cash-outline"
                            placeholder="5000"
                            value={emiDue}
                            onChange={setEmiDue}
                            keyboard="decimal-pad"
                        />

                        <TouchableOpacity onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
                            <LinearGradient
                                colors={['#22C55E', '#16A34A']}
                                style={styles.submitBtn}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <>
                                        <Text style={styles.submitText}>Save Customer</Text>
                                        <Ionicons name="checkmark-circle" size={20} color="white" style={{ marginLeft: 8 }} />
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </LinearGradient>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
        paddingTop: 40,
    },
    headerBox: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    backBtn: {
        marginRight: 15,
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
    },
    subtext: {
        fontSize: 14,
        color: '#94A3B8',
        marginBottom: 30,
        lineHeight: 20,
    },
    formCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
    },
    inputWrapper: {
        marginBottom: 20,
    },
    label: {
        fontSize: 13,
        color: '#F8FAFC',
        marginBottom: 8,
        fontWeight: '600',
        marginLeft: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    input: {
        flex: 1,
        color: 'white',
        fontSize: 16,
    },
    row: {
        flexDirection: 'row',
    },
    submitBtn: {
        flexDirection: 'row',
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        elevation: 10,
        shadowColor: '#22C55E',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    submitText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    }
});

export default AddCustomerScreen;

