import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Dropdown } from 'react-native-element-dropdown';
import BouncyCheckbox from 'react-native-bouncy-checkbox';
import { Button } from 'react-native-paper';

import { getCustomers } from '../services/customerApi';
import { getServices } from '../services/serviceApi';
import { addTransaction } from '../services/transactionApi';

const PRIMARY = '#E8577A';

const formatMoney = (amount) => (amount ?? 0).toLocaleString('vi-VN') + ' đ';

export default function AddTransactionScreen({ navigation }) {
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  // selected: { [serviceId]: quantity }  -> có key nghĩa là đang được chọn
  const [selected, setSelected] = useState({});
  const [userName, setUserName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoadingData(true);
        const [customersData, servicesData, storedUserName] = await Promise.all([
          getCustomers(),
          getServices(),
          AsyncStorage.getItem('userName'),
        ]);
        setCustomers(customersData);
        setServices(servicesData);
        setUserName(storedUserName ?? '');
      } catch (error) {
        console.log(error?.response?.data ?? error);
        Alert.alert('Lỗi', 'Không thể tải dữ liệu, vui lòng thử lại');
      } finally {
        setLoadingData(false);
      }
    })();
  }, []);

  const customerOptions = customers.map((c) => ({
    label: `${c.name} - ${c.phone}`,
    value: c._id,
  }));

  const toggleService = (serviceId, checked) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (checked) {
        next[serviceId] = 1; // mặc định số lượng 1 khi vừa chọn
      } else {
        delete next[serviceId];
      }
      return next;
    });
  };

  const changeQuantity = (serviceId, delta) => {
    setSelected((prev) => {
      const current = prev[serviceId] ?? 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [serviceId]: next };
    });
  };

  const total = services.reduce((sum, s) => {
    const qty = selected[s._id];
    if (!qty) return sum;
    return sum + s.price * qty;
  }, 0);

  const handleSeeSummary = () => {
    if (!selectedCustomerId) {
      Alert.alert('Lỗi', 'Vui lòng chọn khách hàng');
      return;
    }
    const serviceIds = Object.keys(selected);
    if (serviceIds.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng chọn ít nhất 1 dịch vụ');
      return;
    }

    Alert.alert(
      'Confirm',
      `Tạo giao dịch cho khách hàng đã chọn với ${serviceIds.length} dịch vụ, tổng ${formatMoney(
        total,
      )}?`,
      [
        { text: 'CANCEL', style: 'cancel' },
        { text: 'OK', onPress: handleSubmit },
      ],
    );
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const userId = await AsyncStorage.getItem('userId');

      const servicesPayload = Object.entries(selected).map(
        ([serviceId, quantity]) => ({
          _id: serviceId,
          quantity,
          userID: userId,
        }),
      );

      await addTransaction(selectedCustomerId, servicesPayload);
      navigation.goBack(); 
    } catch (error) {
      console.log(error?.response?.data ?? error);
      const serverMsg =
        error?.response?.data?.errors?.[0]?.msg ??
        error?.response?.data?.error ??
        'Không thể tạo giao dịch, vui lòng thử lại';
      Alert.alert('Lỗi', serverMsg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingData) {
    return (
      <View style={styles.center}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
      <Text style={styles.label}>Customer *</Text>
      <Dropdown
        style={styles.dropdown}
        placeholderStyle={styles.dropdownPlaceholder}
        selectedTextStyle={styles.dropdownSelectedText}
        data={customerOptions}
        labelField="label"
        valueField="value"
        placeholder="Select custommer"
        value={selectedCustomerId}
        onChange={(item) => setSelectedCustomerId(item.value)}
      />

      <View style={{ marginTop: 20 }}>
        {services.map((s) => {
          const isChecked = Boolean(selected[s._id]);
          const qty = selected[s._id] ?? 1;

          return (
            <View key={s._id} style={styles.serviceBlock}>
              <View style={styles.serviceRow}>
                <BouncyCheckbox
                  isChecked={isChecked}
                  fillColor={PRIMARY}
                  onPress={(checked) => toggleService(s._id, checked)}
                  text={s.name}
                  textStyle={styles.serviceText}
                  style={{ flex: 1 }}
                />
              </View>

              {isChecked && (
                <>
                  <View style={styles.qtyExecutorRow}>
                    <View style={styles.stepper}>
                      <Text
                        style={styles.stepperBtn}
                        onPress={() => changeQuantity(s._id, -1)}
                      >
                        -
                      </Text>
                      <Text style={styles.stepperValue}>{qty}</Text>
                      <Text
                        style={styles.stepperBtn}
                        onPress={() => changeQuantity(s._id, 1)}
                      >
                        +
                      </Text>
                    </View>

                    {/* Executor cố định là user đang đăng nhập, không cần chọn */}
                    <View style={styles.executorBox}>
                      <Text style={styles.executorText} numberOfLines={1}>
                        {userName || 'Executor'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.priceText}>
                    Price: {formatMoney(s.price)}
                  </Text>
                </>
              )}
            </View>
          );
        })}
      </View>

      <Button
        mode="contained"
        onPress={handleSeeSummary}
        loading={submitting}
        disabled={submitting}
        buttonColor={PRIMARY}
        style={styles.summaryButton}
      >
        {`See summary: (${formatMoney(total)})`}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 13, fontWeight: '600', color: '#333', marginBottom: 6 },
  dropdown: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 12,
    height: 46,
  },
  dropdownPlaceholder: { color: '#999', fontSize: 14 },
  dropdownSelectedText: { color: '#000', fontSize: 14 },
  serviceBlock: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 12,
    marginBottom: 12,
  },
  serviceRow: { flexDirection: 'row', alignItems: 'center' },
  serviceText: {
    textDecorationLine: 'none',
    fontSize: 14,
    color: '#000',
  },
  qtyExecutorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginLeft: 34,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    marginRight: 12,
  },
  stepperBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 16,
    fontWeight: '700',
    color: PRIMARY,
  },
  stepperValue: {
    paddingHorizontal: 10,
    fontSize: 14,
    fontWeight: '600',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#ccc',
  },
  executorBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  executorText: { fontSize: 13, color: '#333' },
  priceText: {
    marginTop: 6,
    marginLeft: 34,
    fontSize: 13,
    fontWeight: '600',
    color: PRIMARY,
  },
  summaryButton: {
    marginTop: 10,
    borderRadius: 8,
    paddingVertical: 4,
  },
});