import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import HomeScreen from '../screens/HomeScreen';
import TasksScreen from '../screens/TasksScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CartScreen from '../screens/CartScreen';
import ProductStackNavigator from './ProductStackNavigator';
import { screenLayout } from '../components/ScreenErrorBoundary';


const Tab = createBottomTabNavigator();

const FEATHER_ICONS = {
  Home: 'home',
  Tasks: 'check-square',
  Map: 'map-pin',
  Products: 'shopping-bag',
  Cart: 'shopping-cart',
  Profile: 'user',
};

export default function BottomTabNavigator({ user }) {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenLayout={screenLayout}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#64748B',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
        tabBarIcon: ({ color, size }) => (
          <Feather
            name={FEATHER_ICONS[route.name]}
            size={size ?? 20}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen name="Home">
        {() => <HomeScreen user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Tasks">
        {() => <TasksScreen user={user} />}
      </Tab.Screen>
      <Tab.Screen
        name="Products"
        component={ProductStackNavigator}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
      />
      <Tab.Screen name="Profile">
        {() => <ProfileScreen user={user} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}









