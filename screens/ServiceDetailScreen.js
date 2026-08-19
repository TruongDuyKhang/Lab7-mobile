import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import Icon from '@react-native-vector-icons/material-design-icons';
import { getServiceById, deleteService } from '../services/serviceApi';

const formatPrice = (price) => (price ?? 0).toLocaleString('vi-VN') + ' đ';
const formatDate = (iso) => (iso ? new Date(iso).toLocaleString('vi-VN') : '—');

export default function ServiceDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const data = await getServiceById(id);
      setService(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDetail();
    }, [id]),
  );

  const confirmDelete = () => {
    Alert.alert(
      'Warning',
      'Are you sure you want to remove this service? This operation cannot be returned',
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'DELETE',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteService(id);
              navigation.goBack();
            } catch (error) {
              console.log(error);
              Alert.alert('Lỗi', 'Không thể xóa dịch vụ');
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

  if (!service) {
    return (
      <View style={styles.center}>
        <Text>Không tìm thấy dịch vụ</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Menu>
          <MenuTrigger>
            <Icon name="dots-vertical" size={24} color="#333" />
          </MenuTrigger>
          <MenuOptions>
            <MenuOption
              onSelect={() => navigation.navigate('EditService', { service })}
              text="Edit"
            />
            <MenuOption onSelect={confirmDelete} text="Delete" />
          </MenuOptions>
        </Menu>
      </View>

      <Text style={styles.label}>
        Service name: <Text style={styles.value}>{service.name}</Text>
      </Text>
      <Text style={styles.label}>
        Price: <Text style={styles.value}>{formatPrice(service.price)}</Text>
      </Text>
      <Text style={styles.label}>
        Creator: <Text style={styles.value}>{service.creatorName ?? '—'}</Text>
      </Text>
      <Text style={styles.label}>
        Time: <Text style={styles.value}>{formatDate(service.createdAt)}</Text>
      </Text>
      <Text style={styles.label}>
        Final update:{' '}
        <Text style={styles.value}>{formatDate(service.updatedAt)}</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 10 },
  label: { fontWeight: 'bold', marginBottom: 8, fontSize: 14 },
  value: { fontWeight: 'normal' },
});