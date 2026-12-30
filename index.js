/**
 * @format
 */

import { AppRegistry } from 'react-native';

import App from './App';

import { name as appName } from './app.json';

import {
  getMessaging,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';

// Handle notifications received when app is in background or quit
setBackgroundMessageHandler(
  getMessaging(),
  async () => {
    // Do not log the payload: it can contain personal data.
  },
);

AppRegistry.registerComponent(appName, () => App);













