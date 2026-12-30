import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { reportError } from '../utils/reportError';

const MAX_RETRIES = 2;

export default class ScreenErrorBoundary extends React.Component {
  state = { hasError: false, retries: 0 };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    reportError(error, `render_${this.props.name}`);
  }

  componentWillUnmount() {
    this.unsubscribeFocus?.();
  }

  retry = () => {
    this.setState(state => ({ hasError: false, retries: state.retries + 1 }));
  };

  goHome = () => {
    const { navigation, name } = this.props;
    if (name === 'ProductDetails') {
      // Removes the broken route, also when it was opened by a deep link.
      navigation.popTo('ProductsList');
    } else if (!this.unsubscribeFocus) {
      // Tab screens stay mounted. Reset only when the user comes back.
      this.unsubscribeFocus = navigation.addListener('focus', () => {
        this.unsubscribeFocus();
        this.unsubscribeFocus = null;
        this.setState({ hasError: false });
      });
    }
    navigation.navigate('Home');
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const isHome = ['Home', 'App'].includes(this.props.name);
    const canRetry = this.state.retries < MAX_RETRIES;
    let message = 'An unexpected error occurred. Please return to the Home screen.';
    if (isHome) {
      message = canRetry
        ? 'An unexpected error occurred. Please try again.'
        : 'This screen still cannot load. Please close and reopen the app.';
    }

    return (
      <View style={styles.container}>
        <Text style={styles.title}>Something went wrong.</Text>
        <Text style={styles.message}>{message}</Text>
        {(!isHome || canRetry) && (
          <Pressable style={styles.button} onPress={isHome ? this.retry : this.goHome}>
            <Text style={styles.buttonText}>{isHome ? 'Retry' : 'Go Back to Home'}</Text>
          </Pressable>
        )}
      </View>
    );
  }
}

// Used by the navigators' screenLayout prop.
export const screenLayout = ({ children, route, navigation }) => (
  <ScreenErrorBoundary name={route.name} navigation={navigation}>
    {children}
  </ScreenErrorBoundary>
);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F8FAFC' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1E293B' },
  message: { fontSize: 15, color: '#64748B', textAlign: 'center', marginTop: 8 },
  button: { marginTop: 20, backgroundColor: '#2563EB', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold' },
});
