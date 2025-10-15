import { PermissionsAndroid, Platform } from 'react-native';
import { Camera } from 'react-native-vision-camera';

export async function requestAllPermissions(locationEnabled) {
  const cameraPermission = await Camera.requestCameraPermission();
  const micPermission = await Camera.requestMicrophonePermission();

  if (cameraPermission !== 'granted' || micPermission !== 'granted') {
    throw new Error('Camera or mic not granted');
  }

  if (Platform.OS === 'android') {
    await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
    ]);
  }

  if (locationEnabled) {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
  }
}
