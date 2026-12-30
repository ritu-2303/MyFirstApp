import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { useCart } from '../context/CartContext';
import useFetch from '../hooks/useFetch';

const ProductDetailsScreen = ({ route }) => {

  
  // Deep links can put any text in params, so check them.
  const params = route?.params;
  const initialProduct =
    typeof params?.product === 'object' && !Array.isArray(params.product)
      ? params.product
      : undefined;

  const rawId = String(params?.productId ?? '');
  const productId = /^\d+$/.test(rawId) ? rawId : undefined;

  const shouldFetch = !initialProduct && Boolean(productId);

  const {
    data,
    loading,
    error,
    refetch,
  } = useFetch(
    productId
      ? `https://dummyjson.com/products/${productId}`
      : null,
    { enabled: shouldFetch }
  );

  
  const product = initialProduct || data;

  const { addToCart } = useCart();

  // Add product to cart
  const handleAddToCart = async () => {
    if (!product) {
      return;
    }

    const success = await addToCart(product);

    if (success) {
      Alert.alert('Success', 'Product added to cart!');
    } else {
      Alert.alert('Error', 'Unable to add product to cart.');
    }
  };

  // Loading screen
  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.message}>
          Loading product details...
        </Text>
      </View>
    );
  }

  // Error screen (only block if no product is available to display)
  if (!product && error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>
          {error}
        </Text>

        {productId && (
          <Pressable
            style={styles.retryButton}
            onPress={refetch}
          >
            <Text style={styles.retryText}>
              Try Again
            </Text>
          </Pressable>
        )}
      </View>
    );
  }

  // Fallback when neither initialProduct nor fetched product exists
  if (!product) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>
          Product not found.
        </Text>
      </View>
    );
  }

  // Product details screen
  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: product.thumbnail }}
        style={styles.productImage}
        resizeMode="contain"
      />

      <View style={styles.detailsContainer}>
        <Text style={styles.title}>
          {product.title}
        </Text>

        <Text style={styles.price}>
          ${product.price}
        </Text>

        <Text style={styles.heading}>
          Description
        </Text>

        <Text style={styles.description}>
          {product.description}
        </Text>

        <Text style={styles.category}>
          Category: {product.category}
        </Text>

        <Text style={styles.rating}>
          Rating: {product.rating} / 5
        </Text>

        <Pressable
          style={styles.cartButton}
          onPress={handleAddToCart}
        >
          <Text style={styles.cartButtonText}>
            Add to Cart
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F8FAFC',
  },
  message: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 15,
  },
  errorText: {
    color: '#DC2626',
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
  productImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#FFFFFF',
  },
  detailsContainer: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2563EB',
    marginTop: 12,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 25,
    color: '#1E293B',
  },
  description: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 8,
    lineHeight: 23,
  },
  category: {
    fontSize: 15,
    marginTop: 20,
    color: '#475569',
  },
  rating: {
    fontSize: 15,
    marginTop: 10,
    color: '#475569',
  },
  cartButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
  },
  cartButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProductDetailsScreen;


























