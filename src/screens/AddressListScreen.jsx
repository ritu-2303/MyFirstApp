import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, FlatList, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { watchAddresses, watchDefaultAddressId, setDefaultAddress, deleteAddress } from '../services/addressService';
import { reportError } from '../utils/reportError';

export default function AddressListScreen({ navigation }) {
  const [addresses, setAddresses] = useState(null);
  const [defaultId, setDefaultId] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const busy = useRef(false);

  useEffect(() => {
    setFailed(false);
    const onError = error => {
      reportError(error, 'address_load');
      setFailed(true);
    };
    const stopList = watchAddresses(setAddresses, onError);
    const stopDefault = watchDefaultAddressId(setDefaultId, onError);
    return () => {
      stopList();
      stopDefault();
    };
  }, [attempt]);

  const run = async (id, action, context) => {
    if (busy.current) return;
    busy.current = true;
    setBusyId(id);
    try {
      await action(id);
    } catch (error) {
      reportError(error, context);
      Alert.alert('Something went wrong', 'Check your internet connection and try again.');
    } finally {
      busy.current = false;
      setBusyId(null);
    }
  };

  const confirmDelete = id =>
    Alert.alert('Delete address', 'Delete this address?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => run(id, deleteAddress, 'address_delete') },
    ]);

  if (failed) {
    return (
      <View style={styles.center}>
        <Text>Unable to load addresses.</Text>
        <Pressable onPress={() => setAttempt(n => n + 1)}><Text style={styles.link}>Try Again</Text></Pressable>
      </View>
    );
  }
  if (!addresses) return <ActivityIndicator style={styles.center} size="large" />;

  return (
    <FlatList
      data={addresses}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.page}
      ListEmptyComponent={<Text style={styles.empty}>No saved addresses yet.</Text>}
      renderItem={({ item }) => {
        const { createdAt, updatedAt, ...address } = item; // dates cannot go in navigation params
        return (
          <View style={styles.card}>
            <Text style={styles.title}>{item.label}{item.id === defaultId ? '  •  Default' : ''}</Text>
            <Text>{item.fullName}, {item.phone}</Text>
            <Text style={styles.text}>{item.formattedAddress}</Text>
            {busyId === item.id ? <ActivityIndicator /> : (
              <View style={styles.row}>
                <Pressable onPress={() => navigation.navigate('AddressForm', { address })}><Text style={styles.link}>Edit</Text></Pressable>
                <Pressable onPress={() => confirmDelete(item.id)}><Text style={styles.danger}>Delete</Text></Pressable>
                {item.id !== defaultId && (
                  <Pressable onPress={() => run(item.id, setDefaultAddress, 'address_default')}><Text style={styles.link}>Set as default</Text></Pressable>
                )}
              </View>
            )}
          </View>
        );
      }}
      
    />
  );
}

const styles = StyleSheet.create({
  page: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  empty: { textAlign: 'center', marginVertical: 30, color: '#64748B' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  title: { fontWeight: 'bold', fontSize: 16, color: '#1E293B', marginBottom: 4 },
  text: { color: '#475569', marginTop: 4 },
  row: { flexDirection: 'row', gap: 22, marginTop: 12 },
  link: { color: '#2563EB', fontWeight: 'bold' },
  danger: { color: '#DC2626', fontWeight: 'bold' },
});
