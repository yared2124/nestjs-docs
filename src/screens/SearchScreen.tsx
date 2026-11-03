import React, { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Chip, Header, Row } from '../components/ui';
import { DocPage, POPULAR_SEARCHES, searchPages } from '../data/docs';

export default function SearchScreen() {
  const nav = useNavigation<any>();
  const { c, fs } = useApp();
  const [q, setQ] = useState('');

  // Decouple user typing from list filtering for smooth 120fps input response
  const deferredQ = useDeferredValue(q);
  const results = useMemo(() => searchPages(deferredQ), [deferredQ]);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title="Search" />

      {/* Fixed Search Bar outside FlatList - prevents keyboard from closing on typing */}
      <View style={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: c.surface,
            borderRadius: 14,
            paddingHorizontal: 14,
            height: 48,
            borderWidth: 1,
            borderColor: c.border,
          }}
        >
          <Ionicons name="search" size={20} color={c.sub} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search NestJS docs (e.g. controllers, guards)..."
            placeholderTextColor={c.sub}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            style={{
              flex: 1,
              color: c.text,
              fontSize: fs(15),
              paddingVertical: 0,
            }}
          />
          {!!q && (
            <Pressable
              onPress={() => setQ('')}
              hitSlop={12}
              style={{ padding: 4 }}
            >
              <Ionicons name="close-circle" size={18} color={c.sub} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Results and Popular chips */}
      <FlatList<DocPage>
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={15}
        maxToRenderPerBatch={15}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        ListHeaderComponent={
          <View style={{ paddingBottom: 10 }}>
            {!deferredQ ? (
              <>
                <Text style={{ color: c.text, fontSize: fs(17), fontWeight: '800', marginTop: 12, marginBottom: 10 }}>
                  Popular Searches
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                  {POPULAR_SEARCHES.map((t) => (
                    <Chip key={t} label={t} onPress={() => setQ(t)} />
                  ))}
                </View>
              </>
            ) : null}

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginTop: 6,
                marginBottom: 6,
              }}
            >
              <Text style={{ color: c.text, fontSize: fs(17), fontWeight: '800' }}>
                {deferredQ ? 'Search Results' : 'All Topics'}
              </Text>
              <Text style={{ color: c.sub, fontSize: fs(13) }}>
                {results.length} {results.length === 1 ? 'topic' : 'topics'}
              </Text>
            </View>

            {results.length === 0 ? (
              <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                <Ionicons name="search-outline" size={40} color={c.sub} style={{ marginBottom: 10, opacity: 0.5 }} />
                <Text style={{ color: c.sub, fontSize: fs(15), textAlign: 'center', lineHeight: fs(21) }}>
                  No documentation found matching "{deferredQ}".{'\n'}Try searching for "controller", "guard", or "typeorm".
                </Text>
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <Row
            icon={item.icon}
            title={item.title}
            subtitle={item.summary}
            onPress={() => nav.navigate('Doc', { pageId: item.id })}
          />
        )}
      />
    </View>
  );
}
