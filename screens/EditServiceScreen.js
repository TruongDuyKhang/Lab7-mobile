import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { updateService } from '../services/serviceApi';

const PRIMARY = '#E8577A';

export default function EditServiceScreen({ route, navigation }) {
  const { service } = route.params; 
  const [name, setName] = useState(service.name);
  const [price, setPrice] = useState(String(service.price));
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên dịch vụ');
      return;
    }
    try {
      setLoading(true);
      await updateService(service._id, name.trim(), Number(price) || 0);
      navigation.goBack(); 
    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi', 'Không thể cập nhật dịch vụ, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="labelLarge">Service name *</Text>
      <TextInput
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
