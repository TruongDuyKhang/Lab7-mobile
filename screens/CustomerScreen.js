import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@react-native-vector-icons/material-design-icons';
import { getCustomers } from '../services/customerApi';

const PRIMARY = '#E8577A';

const formatMoney = (amount) => (amount ?? 0).toLocaleString('vi-VN') + ' đ';

const getLoyaltyLabel = (loyalty) =>
  loyalty === 'member' ? 'Member' : 'Guest';

export default function CustomerScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await getCustomers();
      setCustomers(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchCustomers();
    }, []),
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate('CustomerDetail', { id: item._id })
      }
    >
      <View style={styles.cardLeft}>
        <Text style={styles.line} numberOfLines={1}>
          Customer: <Text style={styles.value}>{item.name}</Text>
        </Text>
        <Text style={styles.line}>
          Phone: <Text style={styles.value}>{item.phone}</Text>
        </Text>
        <Text style={styles.line}>
          Total money:{' '}
          <Text style={styles.money}>{formatMoney(item.totalSpent)}</Text>
        </Text>
      </View>

      <View style={styles.cardRight}>
        <Icon name="crown" size={20} color={PRIMARY} />
        <Text style={styles.loyaltyLabel}>{getLoyaltyLabel(item.loyalty)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Text style={styles.headerTitle}>Customer</Text>
      </View>

      <FlatList
        data={customers}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        refreshing={loading}
        onRefresh={fetchCustomers}
        contentContainerStyle={{ padding: 16, paddingBottom: 90 }}
        ListEmptyComponent={
          !loading && (
            <Text style={{ textAlign: 'center', marginTop: 40, color: '#999' }}>
              Chưa có khách hàng nào
            </Text>
          )
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddCustomer')}
      >
        <Icon name="plus" size={26} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
  },
  cardLeft: { flex: 1, marginRight: 10 },
  line: { fontSize: 13, color: '#333', marginBottom: 4 },
  value: { fontWeight: '600', color: '#000' },
  money: { fontWeight: '700', color: PRIMARY },
  cardRight: { alignItems: 'center', width: 56 },
  loyaltyLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: PRIMARY,
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: PRIMARY,
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
});