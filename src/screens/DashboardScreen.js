import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  ActivityIndicator, StatusBar, SafeAreaView, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getCustomers, setAuthToken } from '../api';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await getCustomers();
      setCustomers(data);
      setError('');
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Session expired. Please log in again.');
      } else {
        setError('Unable to fetch live data. Please check connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCustomers();
    }, [])
  );

  const handleLogout = () => {
    setAuthToken(null);
    navigation.replace('Login');
  };

  const renderItem = ({ item }) => (
    <LinearGradient
      colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
      style={styles.card}
    >
      <View style={styles.cardHeader}>
        <View style={styles.accIconBox}>
          <Ionicons name="card-outline" size={20} color="#38BDF8" />
        </View>
        <Text style={styles.accountNumber}>{item.account_number}</Text>
        <View style={[styles.statusBadge, { backgroundColor: item.emi_due > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)' }]}>
          <Text style={[styles.statusText, { color: item.emi_due > 0 ? '#F87171' : '#4ADE80' }]}>
            {item.emi_due > 0 ? 'Pending' : 'Settled'}
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <View>
            <Text style={styles.label}>EMI DUE</Text>
            <Text style={styles.value}>₹{item.emi_due}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.label}>TENURE</Text>
            <Text style={styles.value}>{item.tenure} Months</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <View>
            <Text style={styles.label}>INTEREST</Text>
            <Text style={styles.subValue}>{item.interest_rate}% APR</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.label}>ISSUED ON</Text>
            <Text style={styles.subValue}>{item.issue_date}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.cardAction}
        onPress={() => navigation.navigate('PaymentHistory', { accountNumber: item.account_number })}
      >
        <Text style={styles.actionText}>View Details</Text>
        <Ionicons name="chevron-forward" size={16} color="#38BDF8" />
      </TouchableOpacity>
    </LinearGradient>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#0F172A', '#1E293B']}
        style={styles.mainGradient}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, Collector</Text>
            <Text style={styles.subGreeting}>Manage your portfolio</Text>
          </View>
          <TouchableOpacity style={styles.profileBtn} onPress={handleLogout}>
            <LinearGradient
              colors={['#38BDF8', '#818CF8']}
              style={styles.profileGradient}
            >
              <Ionicons name="log-out-outline" size={24} color="white" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Summary View */}
        <View style={styles.summaryContainer}>
          <LinearGradient
            colors={['#38BDF8', '#818CF8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.summaryCard}
          >
            <View>
              <Text style={styles.summaryLabel}>Total Managed Loans</Text>
              <Text style={styles.summaryValue}>{customers.length}</Text>
            </View>
            <View style={styles.summaryIconBox}>
              <Ionicons name="stats-chart" size={40} color="rgba(255,255,255,0.3)" />
            </View>
          </LinearGradient>
        </View>

        {/* Quick Actions */}
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AddCustomer')}
          >
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(56, 189, 248, 0.1)' }]}>
              <Ionicons name="person-add" size={22} color="#38BDF8" />
            </View>
            <Text style={styles.actionLabel}>Add New</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('MakePayment')}
          >
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(129, 140, 248, 0.1)' }]}>
              <Ionicons name="cash" size={22} color="#818CF8" />
            </View>
            <Text style={styles.actionLabel}>Collect</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('PaymentHistory')}
          >
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(244, 114, 182, 0.1)' }]}>
              <Ionicons name="time" size={22} color="#F472B6" />
            </View>
            <Text style={styles.actionLabel}>History</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Customer Portfolio</Text>
          <TouchableOpacity onPress={fetchCustomers}>
            <Ionicons name="refresh" size={20} color="#38BDF8" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#38BDF8" />
            <Text style={styles.loadingText}>Syncing records...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerBox}>
            <Ionicons name="alert-circle-outline" size={48} color="#F87171" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <FlatList
            data={customers}
            renderItem={renderItem}
            keyExtractor={(item) => item.account_number}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <View style={styles.centerBox}>
                <Ionicons name="folder-open-outline" size={48} color="#94A3B8" />
                <Text style={styles.emptyText}>No customer data found</Text>
              </View>
            }
          />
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
  mainGradient: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 25,
  },
  greeting: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  subGreeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
  },
  profileBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    overflow: 'hidden',
  },
  profileGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryContainer: {
    marginBottom: 30,
  },
  summaryCard: {
    borderRadius: 24,
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '500',
  },
  summaryValue: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 4,
  },
  summaryIconBox: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  actionButton: {
    width: (width - 60) / 3,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  actionLabel: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: 30,
  },
  card: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  accIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  accountNumber: {
    flex: 1,
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  cardBody: {
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginVertical: 12,
  },
  label: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  value: {
    fontSize: 18,
    color: 'white',
    fontWeight: 'bold',
  },
  subValue: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  cardAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },
  actionText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '600',
    marginRight: 4,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
  },
  loadingText: {
    color: '#94A3B8',
    marginTop: 10,
  },
  errorText: {
    color: '#F87171',
    marginTop: 10,
    textAlign: 'center',
  },
  emptyText: {
    color: '#64748B',
    marginTop: 10,
  }
});

export default DashboardScreen;

