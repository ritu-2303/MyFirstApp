import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

// context is a fixed label such as 'cart_add'. Never pass user data in it.
export function reportError(error, context) {
  try {
    const crashlytics = getCrashlytics();
    const safeError = error instanceof Error ? error : new Error(String(error));
    log(crashlytics, `error:${context}`);
    recordError(crashlytics, safeError);
  } catch (reportingError) {
    if (__DEV__) console.warn('Crashlytics reporting failed', reportingError);
  }
}

export function breadcrumb(message) {
  try {
    log(getCrashlytics(), message);
  } catch (_) {
    // Logging must never break the app.
  }
}
