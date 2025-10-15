import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    useColorScheme
} from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import Geolocation from 'react-native-geolocation-service';
import RNFS from 'react-native-fs';
import { format } from 'date-fns';
import { requestAllPermissions } from '../utils/permissions';
import { loadSettings } from '../utils/settings';
import { saveToGallery } from '../utils/fileUtils';
import Icon from 'react-native-vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';

export default function CameraScreen({ navigation }) {
    const camera = useRef(null);
    const devices = useCameraDevices();
    const focus = useIsFocused()
    const [cameraPosition, setCameraPosition] = useState('back');
    const device = devices.find((d) => d.position === cameraPosition);
    const [recording, setRecording] = useState(false);
    const [timeStr, setTimeStr] = useState('');
    const [settings, setSettings] = useState(null);
    const [location, setLocation] = useState(null);
    const systemScheme = useColorScheme();
    const toggleCamera = () => {
        setCameraPosition((prev) => (prev === 'back' ? 'front' : 'back'));
    };
    useEffect(() => {
        if (focus) {
            (async () => {
                const s = await loadSettings();
                setSettings(s);
                await requestAllPermissions(s.locationEnabled);

                if (s.locationEnabled) {
                    Geolocation.getCurrentPosition(
                        async (pos) => {
                            const coords = pos.coords;
                            console.log(coords, 'pos');
                            try {
                                const url = `https://nominatim.openstreetmap.org/reverse?lat=${coords.latitude}&lon=${coords.longitude}&format=json`;
                                const response = await fetch(url, {
                                    headers: {
                                        'User-Agent': 'Timestamp/1.0 (kamleshshelar44@gmail.com)',
                                        'Accept': 'application/json',
                                    },
                                });

                                if (!response.ok) {
                                    throw new Error(`HTTP error! status: ${response.status}`);
                                }
                                const data = await response.json();

                                setLocation({
                                    ...coords,
                                    name: data?.display_name,
                                });
                            } catch (geoErr) {
                                console.log('Reverse geocode error:', geoErr);
                                setLocation({ ...coords, name: 'Unknown Location' });
                            }
                        },
                        (err) => console.log('location error', err),
                        { enableHighAccuracy: true }
                    );
                }

                updateTime();
                setInterval(updateTime, 1000);
            })();
        }
    }, [focus]);

    const isDarkMode = settings
        ? settings.theme === 'dark' || (settings.theme === 'system' && systemScheme === 'dark')
        : systemScheme === 'dark';

    const updateTime = () => {
        setTimeStr(format(new Date(), 'yyyy-MM-dd HH:mm:ss'));
    };

    const startRecording = async () => {
        if (!camera.current) return;

        setRecording(true);
        const video = await camera.current.startRecording({
            onRecordingFinished: async (video) => {
                setRecording(false);
                await processVideo(video.path);
            },
            onRecordingError: (error) => {
                console.error(error);
                setRecording(false);
            },
        });
    };

    const stopRecording = () => {
        if (camera.current) {
            camera.current.stopRecording();
        }
    };

    const processVideo = async (videoPath) => {
        try {
            const lat = location?.latitude?.toFixed(6);
            const lon = location?.longitude?.toFixed(6);
            const stampText = `${timeStr}${lat && lon ? ` Lat:${lat} Lon:${lon}` : ''}`;
            const outPath = `${RNFS.CachesDirectoryPath}/stamped_${Date.now()}.mp4`;
            const fontPath = '/system/fonts/Roboto-Regular.ttf';
            const safeText = stampText.replace(/'/g, "\\'");
            const drawtext = `drawtext=fontfile=${fontPath}:text='${safeText}':fontsize=40:fontcolor=white:box=1:boxcolor=0x00000099:x=10:y=h-th-10`;

            const cmd = `-y -i "${videoPath}" -vf "${drawtext}" -c:a copy "${outPath}"`;
            await saveToGallery(videoPath);
            // const code = await session.getReturnCode();
            // if (code.getValue() === 0) {
            //     await saveToGallery(outPath);
            //     Alert.alert('Saved', 'Video saved with timestamp!');
            // } else {
            //     Alert.alert('Error', 'Failed to process video');
            // }
        } catch (err) {
            console.log(err);
            Alert.alert('Error', err.message);
        }
    };
    if (!device) return <View style={styles.center}><Text style={{ color: isDarkMode ? '#fff' : '#000' }}>Loading camera...</Text></View>;

    return (
        <View style={styles.container}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', zIndex: 1, backgroundColor: isDarkMode ? '#121212' : '#fff', paddingHorizontal: 10, paddingVertical: 10 }}>
                <View><Text style={{ color: isDarkMode ? '#fff' : '#000', fontSize: 18, fontWeight: '500' }}>Camera</Text></View>

                <View><TouchableOpacity onPress={() => navigation.navigate('Settings')}>
                    <Icon name="settings-outline" size={25} color={isDarkMode ? '#fff' : '#000'} />
                </TouchableOpacity></View>
            </View>
            <Camera
                ref={camera}
                style={StyleSheet.absoluteFill}
                device={device}
                isActive={true}
                video={true}
                audio={true}
            />
            <View style={styles.overlay}>

                {settings?.locationEnabled && (
                    <Text style={styles.location}>
                        {location?.name ? `${location.name.length > 40 ? location.name.substring(0, 40) + '...' : location.name}` : 'Getting location...'}
                    </Text>
                )}
                <Text style={styles.timestamp}>{timeStr}</Text>
                {settings?.locationEnabled && (
                    <>
                        <Text style={styles.location}>
                            {location ? `Latitude: ${location.latitude.toFixed(6)}` : 'Getting location...'}
                        </Text>
                        <Text style={styles.location}>
                            {location ? `Longitude: ${location.longitude.toFixed(6)}` : 'Getting location...'}
                        </Text>
                    </>
                )}
            </View>
            <View style={styles.controls}>
                <TouchableOpacity
                    style={[styles.button, recording && styles.buttonStop]}
                    onPress={recording ? stopRecording : startRecording}>
                    <Text style={styles.buttonText}>{recording ? 'STOP' : 'REC'}</Text>
                </TouchableOpacity>

            </View>
            <View style={styles.backCon}>
                <TouchableOpacity onPress={toggleCamera}>
                    <Icon name="camera-reverse-outline" size={30} color="white" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    overlay: { position: 'absolute', bottom: 130, left: 10, width: '70%' },
    timestamp: { color: 'white', fontSize: 15, marginVertical: 3 },
    location: { color: 'white', fontSize: 15 },
    controls: { position: 'absolute', bottom: 40, alignSelf: 'center' },
    backCon: { position: 'absolute', bottom: 50, right: 20, zIndex: 1 },
    button: {
        width: 60,
        height: 60,
        borderRadius: 40,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonStop: { backgroundColor: 'red' },
    buttonText: { fontWeight: 'bold' },
});
