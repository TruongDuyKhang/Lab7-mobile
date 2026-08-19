import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { addService } from '../services/serviceApi';

const PRIMARY = '#E8577A';

export default function AddServiceScreen({ navigation }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('0');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên dịch vụ');
      return;
    }
    try {
      setLoading(true);
      await addService(name.trim(), Number(price) || 0);
      navigation.goBack();
    } catch (error) {
      console.log(error?.response?.data ?? error);
      const serverMsg =
        error?.response?.data?.errors?.[0]?.msg ??
        error?.response?.data?.error ??
        'Không thể thêm khách hàng, vui lòng thử lại';
      Alert.alert('Lỗi', serverMsg);
    } finally {
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="labelLarge">Service name *</Text>
      <TextInput
        placeholder="Input a service name"
        value={name}
        onChangeText={setName}
        mode="outlined"
        style={styles.input}
      />

      <Text variant="labelLarge" style={{ marginTop: 15 }}>
        Price *
      </Text>
      <TextInput
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
        mode="outlined"
        style={styles.input}
      />

      <Button
        mode="contained"
        onPress={handleAdd}
        loading={loading}
        disabled={loading}
        buttonColor={PRIMARY}
        style={styles.button}
      >
        Add
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  input: { marginTop: 6, backgroundColor: '#fff' },
  button: { marginTop: 25, borderRadius: 8, paddingVertical: 4 },
});
