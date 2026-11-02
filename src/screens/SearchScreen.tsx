import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Chip, Header, Row } from '../components/ui';
import { POPULAR_SEARCHES, searchPages } from '../data/docs';

export default function SearchScreen() {
  const nav = useNavigation<any>();
  const { c, fs } = useApp();
  const [q, setQ] = useState('');
  const results = useMemo(() => searchPages(q), [q]);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Search" />
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.surface, borderRadius: 14, paddingHorizontal: 12, height: 48 }}>
          <Ionicons name="search" size={20} color={c.sub} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search NestJS docs..."
            placeholderTextColor={c.sub}
            autoCapitalize="none"
            autoCorrect={false}
            style={{ flex: 1, color: c.text, fontSize: fs(15) }}
          />
          {!!q && (
            <Pressable onPress={() => setQ('')} hitSlop={10}>
              <Ionicons name="close-circle" size={20} color={c.sub} />
            </Pressable>
          )}
        </View>

        <Text style={{ color: c.text, fontSize: fs(18), fontWeight: '800', marginTop: 22, marginBottom: 10 }}>Popular Searches</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {POPULAR_SEARCHES.map((t) => (
            <Chip key={t} label={t} onPress={() => setQ(t)} />
          ))}
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 24, marginBottom: 10 }}>
          <Text style={{ color: c.text, fontSize: fs(18), fontWeight: '800' }}>{q ? 'Search Results' : 'All Topics'}</Text>
          <Text style={{ color: c.sub, fontSize: fs(13) }}>{results.length} results</Text>
        </View>
        {results.length === 0 ? (
          <Text style={{ color: c.sub, fontSize: fs(15) }}>No pages match "{q}". Try a shorter word, such as "guard" or "module".</Text>
        ) : (
          results.map((p) => (
            <Row key={p.id} icon={p.icon} title={p.title} subtitle={p.summary} onPress={() => nav.navigate('Doc', { pageId: p.id })} />
          ))
        )}
      </ScrollView>
    </View>
  );
}
