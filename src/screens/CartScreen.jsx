import React from 'react';

import {
  View,
  Text,
  Image,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useCart } from '../context/CartContext';

const CartScreen = () => {

  const {
    cartItems,
    removeFromCart,
    loadingCart,
    cartError,
    retryCart,
  } = useCart();

  // Calculate total quantity
  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate total price
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const renderCartItem = ({ item }) => {

    return (
      <View style={styles.card}>

        <Image
          source={{ uri: item.thumbnail }}
          style={styles.productImage}
          resizeMode="contain"
        />

        <View style={styles.details}>

          <Text style={styles.productTitle}>
            {item.title}
          </Text>

          <Text style={styles.price}>
            ${item.price}
          </Text>

          <Text style={styles.quantity}>
            Quantity: {item.quantity}
          </Text>

          <Text style={styles.subtotal}>
            Subtotal: ${(item.price * item.quantity).toFixed(2)}
          </Text>

          <Pressable
            style={styles.removeButton}
            onPress={() => removeFromCart(item.id)}
          >
            <Text style={styles.removeButtonText}>
              Remove
            </Text>
          </Pressable>

        </View>

      </View>
    );
  };
   if (loadingCart) {
    return (
        <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="blue" />
        <Text>Loading your cart...</Text>
        </View>
    );
    }
  if (cartError) {
    return (
      <SafeAreaView style={styles.cartError}>
        <Text>Unable to load your cart.</Text>
        <Pressable onPress={retryCart} style={styles.cartRetry}>
          <Text style={styles.cartRetryText}>Try Again</Text>
        </Pressable>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView  style={[styles.container]} edges={['top', 'left', 'right']}>

      <Text style={styles.heading}>
        My Cart
      </Text>

      <FlatList
        data={cartItems}
        keyExtractor={item => item.id.toString()}
        renderItem={renderCartItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              Your cart is empty!
            </Text>
          </View>
        }
      />

      {cartItems.length > 0 && (

        <View style={styles.summary}>

          <Text style={styles.summaryText}>
            Total Quantity: {totalQuantity}
          </Text>

          <Text style={styles.totalPrice}>
            Total Price: ${totalPrice.toFixed(2)}
          </Text>

        </View>

      )}

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  cartError: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cartRetry: { padding: 16 },
  cartRetryText: { color: '#2563EB', fontWeight: 'bold' },

  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 15, 
    paddingTop: 15
  },

  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 15,
  },

  list: {
    flexGrow: 1,
    paddingBottom: 10,
  },

  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
    elevation: 2,
  },

  productImage: {
    width: 100,
    height: 120,
  },

  details: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },

  productTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  price: {
    fontSize: 16,
    color: '#2563EB',
    fontWeight: 'bold',
    marginTop: 5,
  },

  quantity: {
    fontSize: 14,
    color: '#475569',
    marginTop: 5,
  },

  subtotal: {
    fontSize: 14,
    color: '#1E293B',
    marginTop: 5,
  },

  removeButton: {
    backgroundColor: '#DC2626',
    padding: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
  },

  removeButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  summary: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    elevation: 3,
    marginBottom:30
  },

  summaryText: {
    fontSize: 16,
    color: '#475569',
  },

  totalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563EB',
    marginTop: 8,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyText: {
    fontSize: 17,
    color: '#64748B',
  },
  centerContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: '#F8FAFC',
},

});

export default CartScreen;












