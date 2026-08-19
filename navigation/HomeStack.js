import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import AddServiceScreen from '../screens/AddServiceScreen';
import ServiceDetailScreen from '../screens/ServiceDetailScreen';
import EditServiceScreen from '../screens/EditServiceScreen';

const Stack = createNativeStackNavigator();
const PRIMARY = '#E8577A';

export default function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: PRIMARY },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen
        name="HomeMain"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddService"
        component={AddServiceScreen}
        options={{ title: 'Service' }}
      />
      <Stack.Screen
        name="Detail"
        component={ServiceDetailScreen}
        options={{ title: 'Service detail' }}
      />
      <Stack.Screen
        name="EditService"
        component={EditServiceScreen}
        options={{ title: 'Service' }}
      />
    </Stack.Navigator>
  );
}
