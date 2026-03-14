import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity, Alert,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { makePayment } from '../api';

const MakePaymentScreen = ({ navigation }) => {
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!accountNumber || !amount) {
      Alert.alert('Incomplete Info', 'Please provide both the account number and the collection amount.');
      return;
    }

    setLoading(true);
    try {
      const paymentData = {
        account_number: accountNumber.toUpperCase(),
        payment_amount: parseFloat(amount),
        status: status,
      };

      const res = await makePayment(paymentData);
      Alert.alert('Payment Logged', `Collection for ${accountNumber} recorded successfully.`, [
        { text: 'Finish', onPress: () => navigation.navigate('Dashboard') }
      ]);
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Network error. Data not saved.';
      Alert.alert('Submission Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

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
            <Text style={styles.header}>Collection Entry</Text>
          </View>

          <Text style={styles.subtext}>Log a new EMI payment collection for a customer account.</Text>

          <View style={styles.formCard}>
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>Account Number</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="card-outline" size={18} color="#94A3B8" style={{ marginRight: 12 }} />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. ACC123"
                  placeholderTextColor="#64748B"
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  autoCapitalize="characters"
                />
              </View>
            </View>

            <View style={styles.inputWrapper}>
              <Text style={styles.label}>Collection Amount (₹)</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="cash-outline" size={18} color="#94A3B8" style={{ marginRight: 12 }} />
                <TextInput
                  style={styles.input}
                  placeholder="5000"
                  placeholderTextColor="#64748B"
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <Text style={styles.label}>Payment Status</Text>
            <View style={styles.statusRow}>
              {[
                { id: 'pending', color: '#FAB005', icon: 'time-outline' },
                { id: 'completed', color: '#22C55E', icon: 'checkmark-done-outline' },
                { id: 'failed', color: '#F87171', icon: 'close-outline' }
              ].map((s) => (
                <TouchableOpacity
                  key={s.id}
                  activeOpacity={0.7}
                  style={[
                    styles.statusToggle,
                    status === s.id && { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: s.color }
                  ]}
                  onPress={() => setStatus(s.id)}
                >
                  <Ionicons
                    name={s.icon}
                    size={18}
                    color={status === s.id ? s.color : '#64748B'}
                  />
                  <Text style={[
                    styles.statusLabel,
                    { color: status === s.id ? 'white' : '#64748B' }
                  ]}>
                    {s.id.charAt(0).toUpperCase() + s.id.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
              <LinearGradient
                colors={['#38BDF8', '#818CF8']}
                style={styles.submitBtn}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Text style={styles.submitText}>Confirm Payment</Text>
                    <Ionicons name="arrow-forward" size={18} color="white" style={{ marginLeft: 8 }} />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={styles.infoNotice}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#94A3B8" />
            <Text style={styles.noticeText}>Secure encrypted transmission to AWS servers</Text>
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
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statusToggle: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.02)',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    borderRadius: 12,
    marginHorizontal: 4,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 4,
  },
  submitBtn: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
  },
  noticeText: {
    fontSize: 11,
    color: '#64748B',
    marginLeft: 6,
  }
});

export default MakePaymentScreen;

