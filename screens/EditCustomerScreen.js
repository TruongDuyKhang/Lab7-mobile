import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { updateCustomer } from '../services/customerApi';

const PRIMARY = '#E8577A';

export default function EditCustomerScreen({ route, navigation }) {
  const { customer } = route.params; 
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ tên và số điện thoại');
      return;
    }
    try {
      setLoading(true);
      await updateCustomer(customer._id, name.trim(), phone.trim());
      navigation.goBack(); 
    } catch (error) {
      console.log(error?.response?.data ?? error);
      const serverMsg =
        error?.response?.data?.errors?.[0]?.msg ??
        error?.response?.data?.error ??
        'Không thể cập nhật khách hàng, vui lòng thử lại';
      Alert.alert('Lỗi', serverMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="labelLarge">Customer name *</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        mode="outlined"
        style={styles.input}
      />

      <Text variant="labelLarge" style={{ marginTop: 15 }}>
        Phone *
      </Text>
      <TextInput
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        mode="outlined"
        style={styles.input}
      />

      <Button
        mode="contained"
        onPress={handleUpdate}
        loading={loading}
        disabled={loading}
        buttonColor={PRIMARY}
        style={styles.button}
      >
        Update
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  input: { marginTop: 6, backgroundColor: '#fff' },
  button: { marginTop: 25, borderRadius: 8, paddingVertical: 4 },
});