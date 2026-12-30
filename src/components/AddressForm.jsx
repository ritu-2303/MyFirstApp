import React, { useEffect, useRef, useState } from 'react';
import { newAddressId, saveAddress } from '../services/addressService';
import { reportError } from '../utils/reportError';
import { View, Text, Pressable, Alert, StyleSheet } from 'react-native';
import FormField from './FormField';
import { LABELS, validateAddress } from '../utils/addressValidation';

const EMPTY = {
  fullName: '', phone: '', label: 'Home', house: '', street: '',
  landmark: '', city: '', state: '', postalCode: '', country: 'India',
};

const FIELDS = [
  ['fullName', 'Full name *'],
  ['phone', 'Phone number *', { keyboardType: 'number-pad', maxLength: 10 }],
  ['house', 'House/Flat/Building *'],
  ['street', 'Street/Area *'],
  ['landmark', 'Landmark'],
  ['city', 'City *'],
  ['state', 'State *'],
  ['postalCode', 'PIN code *', { keyboardType: 'number-pad', maxLength: 6 }],
  ['country', 'Country *'],
];

export default function AddressForm({ point, detected, initial, onSaved }) {

   const [form, setForm] = useState({ ...EMPTY, ...initial });

   const idRef = useRef(initial?.id ?? null);
  const [errors, setErrors] = useState({});

  // Fill the location fields from the map.
  useEffect(() => {
  if (!detected) return;

  setForm(current => ({
    ...current,
    house: detected.house || current.house,
    street:
      [detected.road, detected.area].filter(Boolean).join(', ') ||
      current.street,
    city: detected.city || current.city,
    state: detected.state || current.state,
    postalCode: detected.postalCode || current.postalCode,
    country: detected.country || current.country,
     }));
   }, [detected]);

 const [saving, setSaving] = useState(false);
const savingRef = useRef(false); // blocks a second tap

        const save = async () => {
        if (savingRef.current) return;
        const data = { ...form, latitude: point?.latitude, longitude: point?.longitude };
        const found = validateAddress(data);
        setErrors(found);
        if (Object.keys(found).length) return;
        savingRef.current = true;
        setSaving(true);
        try {
            idRef.current = idRef.current || newAddressId();
            await saveAddress(idRef.current, data, false);
            Alert.alert('Saved', 'Your address has been saved.');
            onSaved?.();
        } catch (error) {
            reportError(error, 'address_save');
           Alert.alert('Not saved', 'Unable to save the address. Please try again.');
           
        } finally {
            savingRef.current = false;
            setSaving(false);
        }
    };

  return (
    <View style={styles.box}>
      <Text style={styles.title}>Address Details</Text>
      <View style={styles.row}>
        {LABELS.map(label => (
          <Pressable key={label} style={[styles.chip, form.label === label && styles.chipOn]} onPress={() => setForm({ ...form, label })}>
            <Text style={form.label === label ? styles.white : styles.blue}>{label}</Text>
          </Pressable>
        ))}
      </View>
      {FIELDS.map(([key, label, props]) => (
        <FormField
          key={key}
          label={label}
          value={form[key]}
          error={errors[key]}
          onChangeText={text => {
            setForm(current => ({ ...current, [key]: text }));
            setErrors(current => ({ ...current, [key]: undefined }));
          }}
          {...props}
        />
      ))}
      {errors.location && <Text style={styles.error}>{errors.location}</Text>}
      <Pressable style={styles.button} onPress={save} disabled={saving}>
        <Text style={styles.white}>{saving ? 'Saving…' : 'Save Address'}</Text>
        </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, marginTop: 16 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#1E293B' },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  chip: { borderWidth: 1, borderColor: '#2563EB', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8 },
  chipOn: { backgroundColor: '#2563EB' },
  blue: { color: '#2563EB', fontWeight: 'bold' },
  white: { color: '#FFFFFF', fontWeight: 'bold' },
  error: { color: '#DC2626', marginTop: 8 },
  button: { backgroundColor: '#2563EB', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 16 },
});