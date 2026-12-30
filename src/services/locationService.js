
import { PermissionsAndroid, Linking } from 'react-native';

import Geolocation from 'react-native-geolocation-service';


// Location error messages
const ERRORS = {
  1: [
    'denied',
    'Location permission is denied. Move the pin yourself.',
  ],

  2: [
    'gps',
    'Location is unavailable. Check that GPS is on.',
  ],

  3: [
    'timeout',
    'Getting your location took too long. Try again.',
  ],

  4: [
    'other',
    'Google Play services is not available.',
  ],

  5: [
    'gps',
    'Turn on device location, or move the pin yourself.',
  ],
};


// Create custom error
const failure = (reason, message) =>
  Object.assign(new Error(message), { reason });


// Get current device location
export async function getCurrentLocation() {

  const {
    ACCESS_FINE_LOCATION: fine,
    ACCESS_COARSE_LOCATION: coarse,
  } = PermissionsAndroid.PERMISSIONS;


  // Request permissions
  const result = await PermissionsAndroid.requestMultiple([
    fine,
    coarse,
  ]);


  const values = [
    result[fine],
    result[coarse],
  ];


  // Check whether any location permission is granted
  if (!values.includes(PermissionsAndroid.RESULTS.GRANTED)) {

    if (
      values.includes(
        PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
      )
    ) {
      throw failure(
        'blocked',
        'Location permission is blocked. Enable it in Settings.'
      );
    }

    throw failure(...ERRORS[1]);

  }


  // Fetch current location
  return new Promise((resolve, reject) => {

    Geolocation.getCurrentPosition(

      ({ coords }) => {

        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
        });

      },

      error => {

        const [reason, message] =
          ERRORS[error.code] || [
            'other',
            'Unable to get your location.',
          ];

        reject(failure(reason, message));

      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      }

    );

  });

}


// Open phone settings
export function openSettingsFor(reason) {

  const open =
    reason === 'gps'
      ? Linking.sendIntent(
          'android.settings.LOCATION_SOURCE_SETTINGS'
        )
      : Linking.openSettings();

  return open.catch(() => Linking.openSettings());

}
