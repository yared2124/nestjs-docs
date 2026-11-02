import React from 'react';
import { Alert, ScrollView, Switch, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Header } from '../components/ui';
import { IconName } from '../data/docs';

function Item({ icon, label, value, onPress, right }: { icon: IconName; label: string; value?: string; onPress?: () => void; right?: React.ReactNode }) {
  const { c, fs } = useApp();
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.surface, padding: 14, borderRadius: 14, marginBottom: 8 }}
    >
      <Ionicons name={icon} size={20} color={c.text} />
      <Text style={{ flex: 1, color: c.text, fontSize: fs(15), fontWeight: '600' }}>{label}</Text>
      {right}
      {!!value && <Text style={{ color: c.sub, fontSize: fs(14) }}>{value}</Text>}
      {!!onPress && !right && <Ionicons name="chevron-forward" size={16} color={c.sub} />}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { c, fs, dark, toggleDark, textSize, cycleTextSize, bookmarks, clearBookmarks } = useApp();
  const title = (t: string) => (
    <Text style={{ color: c.sub, fontSize: fs(13), fontWeight: '700', marginTop: 18, marginBottom: 8 }}>{t}</Text>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Settings" />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {title('App Preferences')}
        <Item icon="moon" label="Dark Mode" right={<Switch value={dark} onValueChange={toggleDark} trackColor={{ true: c.red }} />} />
        <Item icon="language" label="Language" value="English" />
        <Item icon="text" label="Text Size" value={textSize} onPress={cycleTextSize} />

        {title('Saved Pages')}
        <Item
          icon="trash-outline"
          label="Clear Bookmarks"
          value={String(bookmarks.length)}
          onPress={() => {
            if (!bookmarks.length) return;
            Alert.alert('Clear bookmarks?', 'All saved pages will be removed from this device.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Clear', style: 'destructive', onPress: clearBookmarks },
            ]);
          }}
        />

        {title('About')}
        <Item icon="information-circle-outline" label="About NestJS Docs" value="v1.0.0" />
      </ScrollView>
    </View>
  );
}
