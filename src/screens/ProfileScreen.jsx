import React from 'react';


import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

import Feather from 'react-native-vector-icons/Feather';

import {
  logoutUser
} from '../services/authService';
import { reportError } from '../utils/reportError';
const ProfileScreen = ({ user }) => {

  // 1. Logout function
  const handleLogout = async () => {
    try {
      await logoutUser();

      console.log('Logged out successfully');
    } catch (error) {
      reportError(error, 'logout');
      console.log('Logout error:', error);

      Alert.alert(
        'Logout Failed',
        error.message || 'Unable to logout',
      );
    }
  };

  return (
    
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.title}>My Profile</Text>

      {/* Profile Icon */}
      <View style={styles.profileIcon}>
        <Feather name="user" size={48} color="#2563EB" />
      </View>

      <Text style={styles.name}>
        {user?.displayName || 'User'}
      </Text>

      <Text style={styles.email}>
        {user?.email || 'No email available'}
      </Text>

      {/* User Details */}
      <View style={styles.card}>

        <Text style={styles.heading}>User Details</Text>

        <Text style={styles.label}>Name</Text>
        <Text style={styles.value}>
          {user?.displayName || 'Not available'}
        </Text>

        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>
          {user?.email || 'Not available'}
        </Text>

        <Text style={styles.label}>User ID</Text>
        <Text style={styles.value}>
          {user?.uid || 'Not available'}
        </Text>

        <Text style={styles.label}>Email Verified</Text>
        <Text style={styles.value}>
          {user?.emailVerified ? 'Yes' : 'No'}
        </Text>

      </View>

      {/* Logout Button */}
      <Pressable
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.buttonText}>
          Logout
        </Text>
      </Pressable>

    </ScrollView>
  
  );
};

const styles = StyleSheet.create({

  container: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 20,
    marginBottom: 25,
  },

  profileIcon: {
    height: 100,
    width: 100,
    borderRadius: 50,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  iconText: {
    fontSize: 48,
  },

  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  email: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 5,
    marginBottom: 25,
  },

  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 14,
    elevation: 3,
    marginBottom: 20,
  },

  heading: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 5,
  },

  value: {
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '500',
    marginBottom: 18,
  },

  logoutButton: {
    width: '100%',
    backgroundColor: '#DC2626',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
});

export default ProfileScreen;











