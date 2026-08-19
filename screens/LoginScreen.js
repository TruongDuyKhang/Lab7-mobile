import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login } from '../services/authService';

const PRIMARY = '#E8577A';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async () => {
    if (!phone.trim() || !password.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ số điện thoại và mật khẩu');
      return;
    }
    try {
      setLoading(true);
      setErrorMsg('');
      const data = await login(phone, password);
      await AsyncStorage.setItem('token', data.token);
      await AsyncStorage.setItem('userName', data.name ?? '');
      await AsyncStorage.setItem('userId', data._id ?? '');
      navigation.replace('Main');
    } catch (error) {
      console.log(error);
      setErrorMsg('Sai số điện thoại hoặc mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        placeholder="Phone"
        value={phone}
        onChangeText={setPhone}
        mode="outlined"
        keyboardType="phone-pad"
        style={styles.input}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        mode="outlined"
        right={
          <TextInput.Icon
            icon={showPassword ? 'eye-off' : 'eye'}
            onPress={() => setShowPassword(!showPassword)}
          />
        }
        style={styles.input}
      />

      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

      <Button
        mode="contained"
        onPress={handleLogin}
        loading={loading}
        disabled={loading}
        buttonColor={PRIMARY}
        style={styles.button}
      >
        Login
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: PRIMARY,
    textAlign: 'center',
    marginBottom: 40,
  },
  input: { marginTop: 15, backgroundColor: '#fff' },
  error: { color: 'red', marginTop: 10, textAlign: 'center' },
  button: { marginTop: 25, borderRadius: 8, paddingVertical: 4 },
});