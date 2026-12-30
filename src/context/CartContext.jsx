import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import { auth } from '../config/firebase.js';
import { reportError } from '../utils/reportError';

import {
  getFirestore,
  collection,
  doc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  runTransaction,
} from '@react-native-firebase/firestore';

const CartContext = createContext();

export const CartProvider = ({ children }) => {

  const [cartItems, setCartItems] = useState([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const [cartError, setCartError] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const retryCart = () => setReloadCount(count => count + 1);

  const user = auth.currentUser;
  const db = getFirestore();

  // 1. Fetch cart data from Firestore
  useEffect(() => {

    if (!user?.uid) {
      setCartItems([]);
      setLoadingCart(false);
      return;
    }

    setLoadingCart(true);
    setCartError(false);

    const cartRef = collection(
      db,
      'users',
      user.uid,
      'cart'
    );

    const unsubscribe = onSnapshot(
      cartRef,
      snapshot => {

        const items = snapshot.docs.map(document => ({
          ...document.data(),
          id: Number(document.id),
        }));

        setCartItems(items);
        setLoadingCart(false);

      },
      error => {

        reportError(error, 'cart_load');
        console.log('Fetch Cart Error:', error);
        setCartError(true);
        setLoadingCart(false);

      }
    );

    return unsubscribe;

  }, [user?.uid, reloadCount]);

  // 2. Add product to cart
  const addToCart = async product => {

    try {

      if (!user?.uid) {
        throw new Error('User is not logged in');
      }

      const productRef = doc(
        db,
        'users',
        user.uid,
        'cart',
        product.id.toString()
      );

      await runTransaction(db, async transaction => {

        const productSnapshot = await transaction.get(productRef);

        if (productSnapshot.exists()) {

          const currentQuantity =
            productSnapshot.data().quantity || 0;

          transaction.update(productRef, {
            quantity: currentQuantity + 1,
            updatedAt: serverTimestamp(),
          });

        } else {

          transaction.set(productRef, {
            ...product,
            quantity: 1,
            updatedAt: serverTimestamp(),
          });

        }

      });

      console.log('Product added to Firestore cart');

      return true;

    } catch (error) {

      reportError(error, 'cart_add');
      console.log('Add to Cart Error:', error);
      return false;

    }
  };

  // 3. Remove product from cart
  const removeFromCart = async productId => {

    try {

      if (!user?.uid) {
        throw new Error('User is not logged in');
      }

      const productRef = doc(
        db,
        'users',
        user.uid,
        'cart',
        productId.toString()
      );

      await deleteDoc(productRef);

      console.log('Product removed from Firestore cart');

      return true;

    } catch (error) {

      reportError(error, 'cart_remove');
      console.log('Remove from Cart Error:', error);
      return false;

    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        loadingCart,
        cartError,
        retryCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  return useContext(CartContext);
};













