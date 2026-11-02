import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Header, PrimaryButton, Row } from '../components/ui';
import { getPage } from '../data/docs';

const fmt = (t: number) =>
  new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export default function BookmarksScreen() {
  const nav = useNavigation<any>();
  const { c, fs, bookmarks } = useApp();
  const items = bookmarks.map((b) => ({ b, page: getPage(b.id) })).filter((x) => x.page);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Bookmarks" />
      {items.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 }}>
          <Ionicons name="bookmark-outline" size={56} color={c.red} />
          <Text style={{ color: c.text, fontSize: fs(18), fontWeight: '800' }}>No bookmarks yet</Text>
          <Text style={{ color: c.sub, fontSize: fs(14), textAlign: 'center' }}>
            Tap the bookmark icon on any page to save it here.
          </Text>
          <PrimaryButton label="Browse Documentation" onPress={() => nav.navigate('Docs')} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {items.map(({ b, page }) => (
            <Row
              key={b.id}
              icon={page!.icon}
              title={page!.title}
              subtitle={'Saved on ' + fmt(b.savedAt)}
              onPress={() => nav.navigate('Doc', { pageId: b.id })}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
