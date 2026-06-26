import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Deixe estes valores vazios, ou substitua pelos seus se não quiser usar o Settings da UI
export const DEFAULT_CLIENT_ID = "m1c6pfuPmXNMH37KxX7dwaF8yELKFmEn";
export const DEFAULT_CLIENT_SECRET = "QiksxdlXwj3HCKpTRxwIpVGq7lZTDoJvvtG1CgGq68ChBOP7FJh9OzFeLdyIQl2l";
export const DEFAULT_THING_ID = "be0b46bf-ed38-4af0-963b-5aeaa5515747";

export async function getCredentials() {
  if (Platform.OS === 'web') {
    return {
      clientId: localStorage.getItem('clientId') || DEFAULT_CLIENT_ID,
      clientSecret: localStorage.getItem('clientSecret') || DEFAULT_CLIENT_SECRET,
      thingId: localStorage.getItem('thingId') || DEFAULT_THING_ID,
    };
  }

  const clientId = await SecureStore.getItemAsync('clientId');
  const clientSecret = await SecureStore.getItemAsync('clientSecret');
  const thingId = await SecureStore.getItemAsync('thingId');

  return {
    clientId: clientId || DEFAULT_CLIENT_ID,
    clientSecret: clientSecret || DEFAULT_CLIENT_SECRET,
    thingId: thingId || DEFAULT_THING_ID,
  };
}

export async function saveCredentials(clientId: string, clientSecret: string, thingId: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem('clientId', clientId);
    localStorage.setItem('clientSecret', clientSecret);
    localStorage.setItem('thingId', thingId);
    return;
  }
  
  await SecureStore.setItemAsync('clientId', clientId);
  await SecureStore.setItemAsync('clientSecret', clientSecret);
  await SecureStore.setItemAsync('thingId', thingId);
}
