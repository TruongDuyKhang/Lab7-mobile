import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import Icon from '@react-native-vector-icons/material-design-icons';
import { getTransactionById, deleteTransaction } from '../services/transactionApi';

const PRIMARY = '#E8577A';

const formatMoney = (amount) => (amount ?? 0).toLocaleString('vi-VN') + ' đ';

const formatDateFull = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

export default function TransactionDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const data = await getTransactionById(id);
      setTransaction(data);
    } catch (error) {
      console.log(error?.response?.data ?? error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDetail();
    }, [id]),
  );

  const confirmCancel = () => {
    Alert.alert(
      'Warning',
      'Are you sure you want to cancel this transaction? This will affect the customer transaction information',
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'YES',
          onPress: async () => {
            try {
              await deleteTransaction(id);
              navigation.goBack();
            } catch (error) {
              console.log(error?.response?.data ?? error);
              Alert.alert('Lỗi', 'Không thể hủy giao dịch');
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

  if (!transaction) {
    return (
      <View style={styles.center}>
        <Text>Không tìm thấy giao dịch</Text>
      </View>
    );
  }

  const amountBeforeDiscount = transaction.priceBeforePromotion ?? 0;
  const totalPayment = transaction.price ?? 0;
  const discount = amountBeforeDiscount - totalPayment;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.menuRow}>
        <Menu>
          <MenuTrigger>
            <Icon name="dots-vertical" size={24} color="#333" />
          </MenuTrigger>
          <MenuOptions>
            <MenuOption onSelect={() => {}} text="See more details" />
            <MenuOption onSelect={confirmCancel} text="Cancel transaction" />
          </MenuOptions>
        </Menu>
      </View>

      <Text style={styles.sectionTitle}>General information</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Transaction code</Text>
        <Text style={styles.value}>{transaction.id}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Customer</Text>
        <Text style={styles.value}>
          {transaction.customer?.name} - {transaction.customer?.phone}
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Creation time</Text>
        <Text style={styles.value}>{formatDateFull(transaction.createdAt)}</Text>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Services list</Text>
      {transaction.services?.map((s) => (
        <View key={s._id} style={styles.serviceRow}>
          <Text style={styles.serviceName} numberOfLines={2}>
            {s.name}
          </Text>
          <Text style={styles.serviceQty}>x{s.quantity ?? 1}</Text>
          <Text style={styles.serviceAmount}>
            {formatMoney((s.price ?? 0) * (s.quantity ?? 1))}
          </Text>
        </View>
      ))}
      <View style={[styles.row, styles.totalRow]}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatMoney(amountBeforeDiscount)}</Text>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Cost</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Amount of money</Text>
        <Text style={styles.value}>{formatMoney(amountBeforeDiscount)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Discount</Text>
        <Text style={styles.discountValue}>-{formatMoney(discount)}</Text>
      </View>

      <View style={[styles.row, styles.paymentRow]}>
        <Text style={styles.paymentLabel}>Total payment</Text>
        <Text style={styles.paymentValue}>{formatMoney(totalPayment)}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  menuRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 10 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: PRIMARY,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: { fontSize: 13, color: '#666' },
  value: { fontSize: 13, fontWeight: '600', color: '#000', flexShrink: 1, textAlign: 'right' },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  serviceName: { flex: 1, fontSize: 13, color: '#333', marginRight: 6 },
  serviceQty: { fontSize: 13, color: '#999', marginRight: 10 },
  serviceAmount: { fontSize: 13, fontWeight: '600', color: '#000', minWidth: 90, textAlign: 'right' },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
    marginTop: 4,
  },
  totalLabel: { fontSize: 13, fontWeight: '700', color: '#000' },
  totalValue: { fontSize: 13, fontWeight: '700', color: '#000' },
  discountValue: { fontSize: 13, fontWeight: '600', color: '#d32f2f' },
  paymentRow: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
    marginTop: 8,
  },
  paymentLabel: { fontSize: 15, fontWeight: '700', color: '#000' },
  paymentValue: { fontSize: 16, fontWeight: '700', color: PRIMARY },
});