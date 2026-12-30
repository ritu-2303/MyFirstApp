import React from 'react';

import {
  Text,
  Image,
  StyleSheet,
  Pressable,
} from 'react-native';

const ProductCard = ({ product, onPress }) => {

  return (
    <Pressable style={styles.productCard} onPress={onPress}>

      <Image
        source={{ uri: product.thumbnail }}
        style={styles.productImage}
        resizeMode="contain"
      />

      <Text style={styles.productTitle}>
        {product.title}
      </Text>

      <Text style={styles.productPrice}>
        ${product.price}
      </Text>

    </Pressable>
  );
};

const styles = StyleSheet.create({

  productCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 3,
  },

  productImage: {
    width: '100%',
    height: 130,
    marginBottom: 10,
  },

  productTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },

  productPrice: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2563EB',
    marginTop: 8,
  },

});

export default ProductCard;
