import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'APP_SETTINGS';

export const DEFAULT_SETTINGS = {
  theme: 'system',         
  defaultMode: 'video',     
  resolution: '1080p',       
  timestampFormat: 'yyyy-MM-dd HH:mm:ss',
  timezone: 'device',   
  locationEnabled: true,
  autoDeleteDays: 30   
};

export async function loadSettings() {
  try {
    const s = await AsyncStorage.getItem(STORAGE_KEY);
    if (!s) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    return JSON.parse(s);
  } catch (e) {
    console.log('loadSettings error', e);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.log('saveSettings error', e);
  }
}
