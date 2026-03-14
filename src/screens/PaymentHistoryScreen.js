import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  FlatList, ActivityIndicator, SafeAreaView, StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getPaymentHistory } from '../api';

const PaymentHistoryScreen = ({ navigation }) => {
  const [accountNumber, setAccountNumber] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!accountNumber) return;
    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const data = await getPaymentHistory(accountNumber.trim());
      setHistory(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError('No transaction history found for this account.');
      } else {
        setError('Failed to sync history from cloud.');
      }
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusTheme = (status) => {
    switch (status.toLowerCase()) {
      case 'completed': return { color: '#22C55E', icon: 'checkmark-circle' };
      case 'failed': return { color: '#F87171', icon: 'close-circle' };
      default: return { color: '#FAB005', icon: 'time' };
    }
  };

  const renderItem = ({ item }) => {
    const theme = getStatusTheme(item.status);
    return (
      <LinearGradient
        colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
        style={styles.card}
      >
        <View style={styles.cardHeader}>
          <View style={styles.txnType}>
            <Ionicons name="receipt-outline" size={18} color="#94A3B8" />
            <Text style={styles.txnId}>TXN #{item.id}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${theme.color}20` }]}>
            <Ionicons name={theme.icon} size={12} color={theme.color} />
            <Text style={[styles.statusText, { color: theme.color }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <View>
              <Text style={styles.label}>ACCOUNT</Text>
              <Text style={styles.accNo}>{item.account_number}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.label}>AMOUNT</Text>
              <Text style={styles.amount}>₹{item.payment_amount}</Text>
            </View>
          </View>

          <View style={styles.footerRow}>
            <Ionicons name="calendar-outline" size={12} color="#64748B" />
            <Text style={styles.dateText}>{item.payment_date}</Text>
          </View>
        </View>
      </LinearGradient>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#0F172A', '#1E293B']} style={styles.gradient}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.header}>Track Collections</Text>
        </View>

        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#94A3B8" style={{ marginRight: 10 }} />
            <TextInput
              style={styles.input}
              placeholder="Enter Account ID"
              placeholderTextColor="#64748B"
              value={accountNumber}
              onChangeText={setAccountNumber}
              autoCapitalize="characters"
            />
            {accountNumber.length > 0 && (
              <TouchableOpacity onPress={() => setAccountNumber('')}>
                <Ionicons name="close-circle" size={20} color="#64748B" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch} activeOpacity={0.8}>
            <LinearGradient
              colors={['#38BDF8', '#818CF8']}
              style={styles.btnGradient}
            >
              <Text style={styles.btnText}>Find</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#38BDF8" />
            <Text style={styles.loadingText}>Searching ledger...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerBox}>
            <Ionicons name="search-outline" size={60} color="#1E293B" style={{ marginBottom: 15 }} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : searched ? (
          <FlatList
            data={history}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.centerBox}>
                <Ionicons name="documents-outline" size={60} color="#1E293B" />
                <Text style={styles.emptyText}>No records found for this ID</Text>
              </View>
            }
          />
        ) : (
          <View style={styles.centerBox}>
            <Ionicons name="finger-print" size={80} color="rgba(255,255,255,0.03)" />
            <Text style={styles.introText}>Enter an account number above to view all historical collections.</Text>
          </View>
        )}
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  gradient: {
    flex: 1,
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 25,
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 15,
  },
  searchSection: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 56,
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: 'white',
    fontSize: 16,
  },
  searchBtn: {
    width: 80,
    height: 56,
    borderRadius: 15,
    overflow: 'hidden',
  },
  btnGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  listContainer: {
    paddingBottom: 30,
  },
  card: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  txnType: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  txnId: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 5,
    textTransform: 'uppercase',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  accNo: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  amount: {
    color: '#38BDF8',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },
  dateText: {
    color: '#64748B',
    fontSize: 12,
    marginLeft: 6,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingText: {
    color: '#64748B',
    marginTop: 15,
  },
  errorText: {
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  introText: {
    color: '#475569',
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 22,
  },
  emptyText: {
    color: '#64748B',
    marginTop: 15,
  }
});

export default PaymentHistoryScreen;

