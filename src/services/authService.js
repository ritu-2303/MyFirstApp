import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  reload,
} from '@react-native-firebase/auth';

import {auth} from '../config/firebase';

// 1. Register user
export const registerUser = async (name, email, password) => {
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  const user = userCredential.user;

  // Update user's display name
  await updateProfile(user, {
    displayName: name.trim(),
  });

  // Reload user to get latest profile data
  await reload(user);

  // Send verification email
  await sendEmailVerification(user);

  return user;
};

// 2. Login user
export const loginUser = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  return userCredential.user;
};

// 3. Logout user
export const logoutUser = async () => {
  await signOut(auth);
};

// 4. Forgot password
export const resetPassword = async email => {
  await sendPasswordResetEmail(auth, email.trim());
};




