import React, { useEffect, useState } from 'react';

import linking from './src/navigation/linking.js';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';

import {
  onAuthStateChanged,
} from '@react-native-firebase/auth';

import {auth} from "./src/config/firebase.js"

import {
  getMessaging,
  register,
  onRegistered,
  onMessage,
  getInitialNotification,
  onNotificationOpenedApp,
} from '@react-native-firebase/messaging';

import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp,
} from '@react-native-firebase/firestore';

import { NavigationContainer } from '@react-navigation/native';

import ScreenErrorBoundary from './src/components/ScreenErrorBoundary';
import { breadcrumb, reportError } from './src/utils/reportError';

import LoginScreen from './src/screens/LoginScreen';

import BottomTabNavigator from './src/navigation/BottomTabNavigator';

import { CartProvider } from './src/context/CartContext';

function AppContent() {
  
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // 1. Check Firebase login status
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (authenticatedUser) => {
        breadcrumb(
          authenticatedUser ? 'auth:signed_in' : 'auth:signed_out',
        );
        setUser(authenticatedUser);
        setInitializing(false);
      },
    );

    return unsubscribe;
  }, []);


  // 2. Register device and save Installation ID in Firestore
  useEffect(() => {
    if (!user?.uid) {
      return;
    }

    const messaging = getMessaging();
    const db = getFirestore();

    // Listen for Firebase Installation ID
    const unsubscribeRegistered = onRegistered(
      messaging,
      async installationId => {
        try {
          // Reference to this user's device document
          const deviceRef = doc(
            db,
            'users',
            user.uid,
            'devices',
            installationId,
          );

          // Save device details in Firestore
          await setDoc(
            deviceRef,
            {
              installationId: installationId,
              platform: Platform.OS,
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          );

        } catch (error) {
          reportError(error, 'device_save');
          console.log('Error saving device ID:', error);
        }
      },
    );

    // Register app installation with Firebase Messaging
    register(messaging)
      .then(() => {
      })
      .catch(error => {
        reportError(error, 'messaging');
        console.log('Firebase Messaging registration failed:', error);
      });

    return unsubscribeRegistered;
  }, [user?.uid]);

  // 3. Handle foreground notifications
  useEffect(() => {
    const messaging = getMessaging();

    const unsubscribe = onMessage(
      messaging,
      async remoteMessage => {
        Alert.alert(
          remoteMessage.notification?.title || 'New Notification',
          remoteMessage.notification?.body || 'You received a message.',
        );
      },
    );

    return unsubscribe;
  }, []);

  // 4. Handle notification tap when app was in background
  useEffect(() => {
    const messaging = getMessaging();

    const unsubscribeOpened = onNotificationOpenedApp(
      messaging,
      remoteMessage => {
        Alert.alert(
          remoteMessage.notification?.title || 'Notification',
          remoteMessage.notification?.body || 'Notification opened',
        );
      },
    );

    // 5. Handle notification tap when app was quit
    getInitialNotification(messaging)
      .then(remoteMessage => {
        if (remoteMessage) {
          Alert.alert(
            remoteMessage.notification?.title || 'Notification',
            remoteMessage.notification?.body || 'Notification opened',
          );
        }
      })
      .catch(error => {
        reportError(error, 'messaging');
        console.log('Initial Notification Error:', error);
      });

    return unsubscribeOpened;
  }, []);

  // 6. Show loading screen while checking authentication
  if (initializing) {
    return (
      <SafeAreaProvider>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />

          <Text style={styles.loadingText}>
            Checking login status...
          </Text>
        </View>
      </SafeAreaProvider>
    );
  }

  // 7. Show bottom tab navigation after login
  if (user) {
  return (
    <SafeAreaProvider>
      <CartProvider>
        <NavigationContainer
          linking={linking}
          onStateChange={state =>
            breadcrumb(`nav:${state?.routes[state.index]?.name}`)
          }
        >
          <BottomTabNavigator user={user} />
        </NavigationContainer>
      </CartProvider>
    </SafeAreaProvider>
  );
}
  // 8. Show login screen if user is not logged in
  return (
    <SafeAreaProvider>
      <LoginScreen />
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <ScreenErrorBoundary name="App">
      <AppContent />
    </ScreenErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#64748B',
  },
});