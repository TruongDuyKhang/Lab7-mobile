import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import Icon from '@react-native-vector-icons/material-design-icons';
import { getCustomerDetail, deleteCustomer } from '../services/customerApi';

const PRIMARY = '#E8577A';

const formatMoney = (amount) => (amount ?? 0).toLocaleString('vi-VN') + ' đ';

const formatDateShort = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${String(
    d.getFullYear(),
  ).slice(-2)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function CustomerDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

    const fetchDetail = async () => {
    try {
      setLoading(true);
      const data = await getCustomerDetail(id);
      setCustomer(data);
    } catch (error) {
      const debugInfo = `Status: ${error?.response?.status}\nData: ${JSON.stringify(
        error?.response?.data,
      )}\nMessage: ${error?.message}`;
      console.log(debugInfo);
      Alert.alert('DEBUG LỖI', debugInfo); // XÓA dòng này sau khi debug xong
    } finally {
      setLoading(false);
    }
  };

  // Refetch mỗi khi quay lại (vd sau khi Edit xong)
  useFocusEffect(
    useCallback(() => {
      fetchDetail();
    }, [id]),
  );

  const confirmDelete = () => {
    Alert.alert(
      'Alert',
      'Are you sure you want to remove this client? This will not be possible to return',
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'DELETE',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCustomer(id);
              navigation.goBack();
            } catch (error) {
              console.log(error?.response?.data ?? error);
              Alert.alert('Lỗi', 'Không thể xóa khách hàng');
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!customer) {
    return (
      <View style={styles.center}>
        <Text>Không tìm thấy khách hàng</Text>
      </View>
    );
  }

  const renderTransaction = ({ item }) => {
    const isCancelled = item.status === 'cancelled';
    return (
      <TouchableOpacity
        style={styles.txCard}
        onPress={() =>
          navigation.getParent()?.navigate('Transaction', {
            screen: 'TransactionDetail',
            params: { id: item._id },
          })
        }
      >
        <View style={styles.txTop}>
          <Text style={styles.txCode} numberOfLines={1}>
            {item.id} - {formatDateShort(item.createdAt)}
            {isCancelled && <Text style={styles.cancelled}> - Cancelled</Text>}
          </Text>
          <Text style={styles.txPrice}>{formatMoney(item.price)}</Text>
        </View>
        {item.services?.map((s) => (
          <Text key={s._id} style={styles.txService} numberOfLines={1}>
            - {s.name}
          </Text>
        ))}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={customer.transactions ?? []}
        keyExtractor={(item) => item._id}
        renderItem={renderTransaction}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View>
            <View style={styles.menuRow}>
              <Menu>
                <MenuTrigger>
                  <Icon name="dots-vertical" size={24} color="#333" />
                </MenuTrigger>
                <MenuOptions>
                  <MenuOption
                    onSelect={() =>
                      navigation.navigate('EditCustomer', { customer })
                    }
                    text="Edit"
                  />
                  <MenuOption onSelect={confirmDelete} text="Delete" />
                </MenuOptions>
              </Menu>
            </View>

            <Text style={styles.sectionTitle}>General information</Text>
            <Text style={styles.label}>
              Name: <Text style={styles.value}>{customer.name}</Text>
            </Text>
            <Text style={styles.label}>
              Phone: <Text style={styles.value}>{customer.phone}</Text>
            </Text>
            <Text style={styles.label}>
              Total spent:{' '}
              <Text style={styles.money}>{formatMoney(customer.totalSpent)}</Text>
            </Text>
            <Text style={styles.label}>
              Time: <Text style={styles.value}>{formatDateShort(customer.createdAt)}</Text>
            </Text>
            <Text style={styles.label}>
              Last update:{' '}
              <Text style={styles.value}>{formatDateShort(customer.updatedAt)}</Text>
            </Text>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>
              Transaction history
            </Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={{ color: '#999', marginTop: 10 }}>
            Khách hàng chưa có giao dịch nào
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  menuRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 10 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: PRIMARY, marginBottom: 8 },
  label: { fontSize: 13, color: '#333', marginBottom: 4 },
  value: { fontWeight: '600', color: '#000' },
  money: { fontWeight: '700', color: PRIMARY },
  txCard: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  txTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  txCode: { flex: 1, fontSize: 13, fontWeight: '700', color: '#000', marginRight: 8 },
  cancelled: { color: '#d32f2f', fontWeight: '700' },
  txPrice: { fontSize: 13, fontWeight: '700', color: PRIMARY },
  txService: { fontSize: 12, color: '#333', marginTop: 2 },
});