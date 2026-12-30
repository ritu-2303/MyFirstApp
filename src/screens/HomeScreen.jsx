import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AddressMap from '../components/AddressMap';
import AddressListScreen from './AddressListScreen';
import {
  getCurrentLocation,
  openSettingsFor,
} from '../services/locationService';
import { reverseGeocode } from '../services/geocodingService';
import { reportError } from '../utils/reportError';
import AddressForm from '../components/AddressForm';

const HomeScreen = ({ user }) => {
  const [point, setPoint] = useState(null);
  const [focus, setFocus] = useState(null);
  const [mapTouched, setMapTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState(null);
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showList, setShowList] = useState(false);
  const [editing, setEditing] = useState(null);
  const [fromList, setFromList] = useState(false);

  const openForm = (saved = null, cameFromList = false) => {
    setEditing(saved);
    setFromList(cameFromList);
    setShowList(false);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setShowList(fromList);
  };

  // Reverse geocoding
  useEffect(() => {
    if (!point) return undefined;

    let cancelled = false;
    setAddress(null);
    setMessage('Finding address…');

    const timer = setTimeout(async () => {
      try {
        const found = await reverseGeocode(
          point.latitude,
          point.longitude
        );
        if (cancelled) return;
        setAddress(found);
        setMessage('');
      } catch (error) {
        if (!cancelled) {
          setMessage(
            'Could not get the address. Check your internet and move the pin again.'
          );
        }
      }
    }, 1000);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [point]);

  // Get current device location
  const useMyLocation = async () => {
    setLoading(true);
    try {
      const next = await getCurrentLocation();
      setFocus(next);
      setPoint(next);
    } catch (error) {
      if (!error.reason) reportError(error, 'get_current_location');
      const canOpenSettings = ['denied', 'blocked', 'gps'].includes(
        error.reason
      );
      const actions = canOpenSettings
        ? [
            {
              text: 'Cancel',
              style: 'cancel',
            },
            {
              text: 'Settings',
              onPress: () => openSettingsFor(error.reason),
            },
          ]
        : [
            {
              text: 'OK',
            },
          ];

      Alert.alert(
        'Location',
        `${error.message || 'Unable to get your current location.'}\n\nYou can still select your location on the map.`,
        actions
      );
    } finally {
      setLoading(false);
    }
  };

  // Get user's display name
  const getUserDisplayName = (currentUser) => {
    const name = currentUser?.displayName?.trim();
    if (name) return name;

    const emailPrefix = currentUser?.email?.split('@')?.[0]?.trim();
    if (emailPrefix) {
      return (
        emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1)
      );
    }

    return 'there';
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        scrollEnabled={!mapTouched}
        keyboardShouldPersistTaps="handled"
      >
        {/* Welcome */}
        <Text style={styles.title}>Welcome!</Text>
        <Text style={styles.subtitle}>
          You have successfully logged in.
        </Text>

        {/* User Details */}
        <View style={styles.card}>
          <Text style={styles.heading}>
            Hello, {getUserDisplayName(user)}!
          </Text>
          <Text style={styles.value}>
            Welcome to your Home screen.
          </Text>
        </View>

        {/* Location and Map */}
        <View style={styles.card}>
          <Text style={styles.heading}>Select Location</Text>

          {/* Map */}
          <View
            onTouchStart={() => setMapTouched(true)}
            onTouchEnd={() => setMapTouched(false)}
            onTouchCancel={() => setMapTouched(false)}>
            <AddressMap focus={focus} onMove={setPoint} />
          </View>

          {/* Latitude */}
          <Text style={styles.label}>Latitude</Text>
          <Text style={styles.value}>
            {loading
              ? 'Fetching…'
              : point
              ? point.latitude.toFixed(6)
              : 'Not selected'}
          </Text>

          {/* Longitude */}
          <Text style={styles.label}>Longitude</Text>
          <Text style={styles.value}>
            {loading
              ? 'Fetching…'
              : point
              ? point.longitude.toFixed(6)
              : 'Not selected'}
          </Text>

          {/* Address Loading / Error Message */}
          {!!message && <Text style={styles.value}>{message}</Text>}

          {/* Reverse Geocoded Address */}
          {address && (
            <View>
              <Text style={styles.value}>
                House number: {address.house || 'Not found'}
              </Text>
              <Text style={styles.value}>
                Street: {address.road || 'Not found'}
              </Text>
              <Text style={styles.value}>
                Area: {address.area || 'Not found'}
              </Text>
              <Text style={styles.value}>
                City: {address.city || 'Not found'}
              </Text>
              <Text style={styles.value}>
                State: {address.state || 'Not found'}
              </Text>
              <Text style={styles.value}>
                PIN code: {address.postalCode || 'Not found'}
              </Text>
              <Text style={styles.value}>
                Country: {address.country || 'Not found'}
              </Text>
              <Text style={styles.label}>
                © OpenStreetMap contributors
              </Text>
            </View>
          )}
        </View>

        {/* Current Location Button */}
        <Pressable
          style={[styles.button, loading && styles.disabledButton]}
          onPress={useMyLocation}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Getting Location...' : 'Use My Current Location'}
          </Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => openForm()}>
          <Text style={styles.buttonText}>Add Address</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => setShowList(true)}>
          <Text style={styles.buttonText}>My Addresses</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={showForm}
        animationType="slide"
        onRequestClose={closeForm}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
            <ScrollView
              contentContainerStyle={{ padding: 16, paddingBottom: 60 }}
              keyboardShouldPersistTaps="handled"
            >
              <Pressable onPress={closeForm}>
                <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
                  ← Back
                </Text>
              </Pressable>
              <AddressForm
                point={editing || point}
                detected={editing ? null : address}
                initial={editing}
                onSaved={closeForm}
              />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      <Modal
        visible={showList}
        animationType="slide"
        onRequestClose={() => setShowList(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
          <Pressable
            style={{ padding: 16 }}
            onPress={() => setShowList(false)}
          >
            <Text style={{ color: '#2563EB', fontWeight: 'bold' }}>
              ← Back
            </Text>
          </Pressable>
          <AddressListScreen
            navigation={{
              navigate: (_, params) => openForm(params?.address, true),
            }}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1E293B',
    textAlign: 'center',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 14,
    elevation: 3,
    marginBottom: 18,
  },
  heading: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 15,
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
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
});

export default HomeScreen;




// cd android
// .\gradlew.bat assembleRelease
// adb install -r ".\app\build\outputs\apk\release\app-release.apk"



