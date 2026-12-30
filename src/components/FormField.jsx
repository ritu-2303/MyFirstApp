import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';

export default function FormField({ label, error, ...inputProps }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, error && styles.invalid]}
        placeholderTextColor="#94A3B8"
        accessibilityLabel={label}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 12 },
  label: { color: '#475569', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 10, color: '#1E293B', backgroundColor: '#FFFFFF' },
  invalid: { borderColor: '#DC2626' },
  error: { color: '#DC2626', marginTop: 3 },
});
