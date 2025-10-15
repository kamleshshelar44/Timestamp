import RNFS from 'react-native-fs';
import { Alert, Platform } from 'react-native';
import {CameraRoll} from '@react-native-camera-roll/camera-roll';

export async function saveToGallery(filePath) {

  const cleanPath = filePath.startsWith('file://')
    ? filePath
    : 'file://' + filePath;

  try {
    await CameraRoll.save(cleanPath, { type: 'video', album: 'CameraStampApp' });
    Alert.alert('Saved', 'Video saved to gallery!');
    return true;
  } catch (error) {
    console.log('failed:', error);
    if (Platform.OS === 'android') {
      try {
        const destDir = '/storage/emulated/0/DCIM/CameraStampApp';
        await RNFS.mkdir(destDir);
        const destPath = `${destDir}/video_${Date.now()}.mp4`;

        const sourcePath = cleanPath.replace('file://', '');
        await RNFS.copyFile(sourcePath, destPath);
        return true;
      } catch (fallbackError) {
        console.log('failed:', fallbackError);
      }
    }

    return false;
  }
}
