
import React, {useState} from 'react';

import {SafeAreaView} from 'react-native-safe-area-context';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform,

} from 'react-native';

import {
  registerUser,
  loginUser,
  resetPassword,
} from '../services/authService';

// Email validation
const validateEmail = email => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

// Password validation (for signup)
const validatePassword = password => {
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-+=]).{8,}$/;

  return passwordRegex.test(password);
};

const LoginScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);

  // LOGIN AND SIGNUP
  const handleAuthentication = async () => {
    // Name validation
    if (isSignup && !name.trim()) {
      Alert.alert('Validation Error', 'Please enter your name');
      return;
    }

    // Empty email check
    if (!email.trim()) {
      Alert.alert('Validation Error', 'Email is required');
      return;
    }

    // Email format check
    if (!validateEmail(email)) {
      Alert.alert(
        'Invalid Email',
        'Please enter a valid email address',
      );
      return;
    }

    // Empty password check
    if (!password) {
      Alert.alert('Validation Error', 'Password is required');
      return;
    }

    // Strong password check only during signup
    if (isSignup && !validatePassword(password)) {
      Alert.alert(
        'Weak Password',
        'Password must contain:\n\n' +
          '• At least 8 characters\n' +
          '• One uppercase letter (A-Z)\n' +
          '• One lowercase letter (a-z)\n' +
          '• One number (0-9)\n' +
          '• One special character (!@#$ etc.)',
      );
      return;
    }

    try {
      setLoading(true);

      if (isSignup) {
        // Register new user
        const user = await registerUser(
          name,
          email,
          password,
        );

      Alert.alert(
        'Registration Successful',
        `Welcome ${user.displayName || name.trim()}!\nVerification email sent to ${user.email}.`,
      );
      } else {
        // Login existing user
        const user = await loginUser(email, password);

        Alert.alert(
          'Login Successful',
          `Welcome back ${user.email}!`,
        );
      }
    } catch (error) {
      console.log(
        'Authentication Error:',
        error.code,
        error.message,
      );

      Alert.alert(
        'Authentication Failed',
        error.message || 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  // FORGOT PASSWORD
  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert(
        'Email Required',
        'Please enter your email address first',
      );
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert(
        'Invalid Email',
        'Please enter a valid email address',
      );
      return;
    }

    try {
      setLoading(true);

      await resetPassword(email);

      Alert.alert(
        'Success',
        'Password reset email sent successfully!',
      );
    } catch (error) {
      console.log('Reset Password Error:', error.code);

      Alert.alert(
        'Error',
        error.message || 'Unable to send password reset email',
      );
    } finally {
      setLoading(false);
    }
  };

  // SWITCH BETWEEN LOGIN AND SIGNUP
  const toggleAuthMode = () => {
    setIsSignup(previous => !previous);
    setName('');
    setPassword('');
  };

  
  return (
  <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formContainer}>

          <Text style={styles.title}>
            {isSignup ? 'Create Account' : 'Welcome Back'}
          </Text>

          <Text style={styles.subtitle}>
            {isSignup
              ? 'Sign up to get started'
              : 'Login to your account'}
          </Text>

          {isSignup && (
            <TextInput
              style={styles.input}
              placeholder="Enter Your Name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              editable={!loading}
            />
          )}

          <TextInput
            style={styles.input}
            placeholder="Enter Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          <TextInput
            style={styles.input}
            placeholder="Enter Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            editable={!loading}
          />

          {!isSignup && (
            <Pressable
              style={styles.forgotButton}
              onPress={handleForgotPassword}
              disabled={loading}
            >
              <Text style={styles.forgotText}>
                Forgot Password?
              </Text>
            </Pressable>
          )}

          <Pressable
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            onPress={handleAuthentication}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                {isSignup ? 'Create Account' : 'Login'}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={toggleAuthMode}
            disabled={loading}
          >
            <Text style={styles.signupText}>
              {isSignup
                ? 'Already have an account? Login'
                : "Don't have an account? Sign Up"}
            </Text>
          </Pressable>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

};

export default LoginScreen;

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  formContainer: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 18,
    elevation: 4,
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1E293B',
  },

  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    color: '#64748B',
    marginTop: 10,
    marginBottom: 30,
  },

  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 18,
    color: '#1E293B',
  },

  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },

  forgotText: {
    color: '#2563EB',
    fontWeight: '600',
  },

  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  signupText: {
    textAlign: 'center',
    color: '#2563EB',
    fontSize: 15,
    marginTop: 25,
    fontWeight: '600',
  },
});


