import React from 'react';

import {
  Pressable,
  Text,
} from 'react-native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ProductsScreen from '../screens/ProductsScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';

import { screenLayout } from '../components/ScreenErrorBoundary';

const Stack = createNativeStackNavigator();

const ProductStackNavigator = () => {

  return (
    <Stack.Navigator screenLayout={screenLayout}>

      <Stack.Screen
        name="ProductsList"
        component={ProductsScreen}
        options={{
          title: 'Products',
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
        options={({ navigation }) => ({
          title: 'Product Details',
          headerShown: true,

          headerLeft: () => (
            <Pressable
              onPress={() => navigation.popTo('ProductsList')}
              style={{ paddingRight: 15 }}
            >
              <Text style={{ fontSize: 28, color: '#2563EB' }}>
                {'‹'}
              </Text>
            </Pressable>
          ),
        })}
      />

    </Stack.Navigator>
  );
};

export default ProductStackNavigator;


