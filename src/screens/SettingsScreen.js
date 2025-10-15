import React, { useEffect, useState } from 'react';
import { View, Text, Switch, StyleSheet, Button, TextInput, useColorScheme, TouchableOpacity, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { loadSettings, saveSettings } from '../utils/settings';
import Icon from 'react-native-vector-icons/Ionicons';

export default function SettingsScreen({ navigation }) {
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    (async () => {
      const s = await loadSettings();
      setSettings(s);
    })();
  }, []);

  if (!settings) return null;

  const isDarkMode = settings.theme === 'dark' || (settings.theme === 'system' && systemScheme === 'dark');

  function update(partial) {
    const next = { ...settings, ...partial };
    setSettings(next);
    saveSettings(next);
  }

  return (
   <ScrollView style={{ backgroundColor: isDarkMode ? '#000' : '#fff' }} keyboardShouldPersistTaps="handled">
     <View style={[styles.container, { backgroundColor: isDarkMode ? '#121212' : '#fff' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
        <TouchableOpacity onPress={() => { navigation.goBack(); }}>
          <Icon name="arrow-back" size={25} color={isDarkMode ? '#fff' : '#000'} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center', marginRight: 25 }}>
          <Text style={{ fontSize: 20, fontWeight: '500', color: isDarkMode ? '#fff' : '#000' }}>Settings</Text>
        </View>
      </View>

      <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#000' }]}>Theme</Text>
      <Picker
        selectedValue={settings.theme}
        onValueChange={(val) => update({ theme: val })}
        style={{ color: isDarkMode ? '#fff' : '#000' }}
      >
        <Picker.Item label="System" value="system" />
        <Picker.Item label="Light" value="light" />
        <Picker.Item label="Dark" value="dark" />
      </Picker>

      <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#000' }]}>Default Mode</Text>
      <Picker
        selectedValue={settings.defaultMode}
        onValueChange={(val) => update({ defaultMode: val })}
        style={{ color: isDarkMode ? '#fff' : '#000' }}
      >
        <Picker.Item label="Video" value="video" />
        <Picker.Item label="Photo" value="photo" />
      </Picker>

      <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#000' }]}>Resolution</Text>
      <Picker
        selectedValue={settings.resolution}
        onValueChange={(val) => update({ resolution: val })}
        style={{ color: isDarkMode ? '#fff' : '#000' }}
      >
        <Picker.Item label="720p" value="720p" />
        <Picker.Item label="1080p" value="1080p" />
        <Picker.Item label="4K" value="4K" />
        <Picker.Item label="Auto" value="auto" />
      </Picker>

      <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#000' }]}>Timestamp Format</Text>
      <TextInput
        style={[styles.input, { color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd' }]}
        value={settings.timestampFormat}
        onChangeText={(t) => update({ timestampFormat: t })}
      />

      <View style={styles.row}>
        <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#000' }]}>Location Tagging</Text>
        <Switch
          value={settings.locationEnabled}
          onValueChange={(v) => update({ locationEnabled: v })}
        />
      </View>

      <Text style={[styles.label, { color: isDarkMode ? '#fff' : '#000' }]}>Auto-delete files after N days</Text>
      <TextInput
        style={[styles.input, { color: isDarkMode ? '#fff' : '#000', borderColor: isDarkMode ? '#555' : '#ddd' }]}
        keyboardType="numeric"
        value={String(settings.autoDeleteDays)}
        onChangeText={(t) => update({ autoDeleteDays: Number(t) || 0 })}
      />

      <View style={{ marginTop: 20 }}>
        <Button
          title="Reset to Defaults"
          onPress={() => { update({ ...require('../utils/settings').DEFAULT_SETTINGS }); }}
          color={isDarkMode ? '#888' : undefined}
        />
      </View>
    </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  label: { fontSize: 16, fontWeight: '600', marginTop: 10 },
  input: { borderWidth: 1, padding: 8, marginTop: 8, borderRadius: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }
});
