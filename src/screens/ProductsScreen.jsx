
import React from 'react';

import ProductCard from '../components/ProductCard';

import useFetch from '../hooks/useFetch';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Pressable,
} from 'react-native';

const ProductsScreen = ({ navigation }) => {
  const {
    data,
    loading,
    error,
    refetch,
  } = useFetch('https://dummyjson.com/products');

  const products = data?.products || [];

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />

        <Text>Loading products...</Text>
      </View>
    );
  }

  // Error UI
  if (error) {
    return (
      <View style={styles.center}>

        <Text style={styles.errorText}>
          {error}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={refetch}
        >
          <Text style={styles.retryText}>
            Try Again
          </Text>
        </Pressable>

      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>

      <Text style={styles.title}>
        Products
      </Text>

      <FlatList
        data={products}

        keyExtractor={(item) => item.id.toString()}

        numColumns={2}

        contentContainerStyle={styles.list}

        columnWrapperStyle={styles.row}

        renderItem={({ item }) => (

          <ProductCard
            product={item}
            onPress={() =>{
              navigation.push('ProductDetails', {
                product: item,
              })}
            }
          />

        )}

      />

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#F8FAFC',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#1E293B',
  },

  list: {
    paddingBottom: 20,
  },

  row: {
    justifyContent: 'space-between',
  },

  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 15,
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

});

export default ProductsScreen;
