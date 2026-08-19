import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@react-native-vector-icons/material-design-icons';
import { getServices } from '../services/serviceApi';

const PRIMARY = '#E8577A';

const formatPrice = (price) => (price ?? 0).toLocaleString('vi-VN') + ' đ';

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const data = await getServices();
      setServices(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchServices();
    }, []),
  );

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.serviceItem}
      onPress={() => navigation.navigate('Detail', { id: item._id })}
    >
      <Text style={styles.serviceName} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={styles.servicePrice}>{formatPrice(item.price)}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={[
        styles.header,
        {
          paddingTop: insets.top + 14,
          paddingBottom: 14,
        }
      ]}>
        <Text style={styles.headerTitle}>HUYỀN TRINH</Text>
        <Avatar.Icon size={32} icon="account" style={styles.avatar} />
      </View>

      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>KAMI SPA</Text>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Danh sách dịch vụ</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddService')}
        >
          <Icon name="plus" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={services}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        refreshing={loading}
        onRefresh={fetchServices}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          !loading && (
            <Text style={{ textAlign: 'center', marginTop: 40, color: '#999' }}>
              Chưa có dịch vụ nào
            </Text>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    backgroundColor: PRIMARY,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  avatar: { backgroundColor: '#fff' },
  logoContainer: { alignItems: 'center', marginVertical: 16 },
  logoText: { fontSize: 22, fontWeight: 'bold', color: PRIMARY },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  listTitle: { fontSize: 15, fontWeight: 'bold' },
  addButton: {
    backgroundColor: PRIMARY,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
  },
  serviceName: { fontSize: 14, fontWeight: '600', flex: 1, marginRight: 8 },
  servicePrice: { fontSize: 14, fontWeight: '600', color: '#333' },
});