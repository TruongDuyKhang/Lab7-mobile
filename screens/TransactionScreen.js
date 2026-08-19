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
import { getTransactions } from '../services/transactionApi';

const PRIMARY = '#E8577A';

const formatMoney = (amount) => (amount ?? 0).toLocaleString('vi-VN') + ' đ';

const formatDateShort = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  const dd = pad(d.getDate());
  const mm = pad(d.getMonth() + 1);
  const yy = String(d.getFullYear()).slice(-2);
  const hh = pad(d.getHours());
  const min = pad(d.getMinutes());
  return `${dd}/${mm}/${yy} ${hh}:${min}`;
};

export default function TransactionScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.log(error?.response?.data ?? error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTransactions();
    }, []),
  );

  const renderItem = ({ item }) => {
    const isCancelled = item.status === 'cancelled';

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate('TransactionDetail', { id: item._id })
        }
      >
        <View style={styles.cardTop}>
          <Text style={styles.code} numberOfLines={1}>
            {item.id} - {formatDateShort(item.createdAt)}
            {isCancelled && <Text style={styles.cancelled}> - Cancelled</Text>}
          </Text>
          <Text style={styles.price}>{formatMoney(item.price)}</Text>
        </View>

        {item.services?.map((s) => (
          <Text key={s._id} style={styles.serviceLine} numberOfLines={1}>
            - {s.name}
          </Text>
        ))}

        <Text style={styles.customerLine} numberOfLines={1}>
          Customer: {item.customer?.name ?? ''}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <Text style={styles.headerTitle}>Transaction</Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        refreshing={loading}
        onRefresh={fetchTransactions}
        contentContainerStyle={{ padding: 16, paddingBottom: 90 }}
        ListEmptyComponent={
          !loading && (
            <Text style={{ textAlign: 'center', marginTop: 40, color: '#999' }}>
              Chưa có giao dịch nào
            </Text>
          )
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction')}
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
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  code: { flex: 1, fontSize: 13, fontWeight: '700', color: '#000', marginRight: 8 },
  cancelled: { color: '#d32f2f', fontWeight: '700' },
  price: { fontSize: 14, fontWeight: '700', color: PRIMARY },
  serviceLine: { fontSize: 13, color: '#333', marginTop: 2 },
  customerLine: { fontSize: 12, color: '#999', marginTop: 6 },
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