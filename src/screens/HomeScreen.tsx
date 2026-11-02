import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Header, IconButton, Logo, PrimaryButton, Row } from '../components/ui';
import { IconName, getPage } from '../data/docs';

const QUICK: { label: string; icon: IconName; go: [string, object] }[] = [
  { label: 'Getting Started', icon: 'rocket', go: ['Doc', { pageId: 'getting-started' }] },
  { label: 'Core Concepts', icon: 'book', go: ['Section', { sectionId: 'fundamentals' }] },
  { label: 'API Reference', icon: 'cube', go: ['Section', { sectionId: 'http' }] },
  { label: 'Recipes', icon: 'extension-puzzle', go: ['Section', { sectionId: 'data' }] },
];

export default function HomeScreen() {
  const nav = useNavigation<any>();
  const { c, dark, toggleDark, fs } = useApp();
  const popular = ['controllers', 'modules', 'providers'].map((id) => getPage(id)!);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header
        left={<IconButton name="menu" onPress={() => nav.navigate('Docs')} />}
        right={<IconButton name={dark ? 'moon' : 'sunny'} onPress={toggleDark} color={dark ? c.text : '#F59E0B'} />}
        title="NestJS Docs"
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View style={{ backgroundColor: c.hero, borderRadius: 20, padding: 18, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', right: -30, bottom: -30, opacity: 0.35 }}>
            <Logo size={150} />
          </View>
          <Text style={{ color: c.text, fontSize: fs(24), fontWeight: '900', width: '75%' }}>
            Build powerful server-side applications with NestJS
          </Text>
          <Text style={{ color: c.sub, fontSize: fs(13), marginVertical: 12, width: '70%' }}>
            A progressive Node.js framework for building efficient, scalable apps.
          </Text>
          <View style={{ flexDirection: 'row' }}>
            <PrimaryButton label="Explore Documentation" onPress={() => nav.navigate('Docs')} />
          </View>
        </View>

        <Text style={{ color: c.text, fontSize: fs(20), fontWeight: '800', marginTop: 22, marginBottom: 12 }}>
          Quick Access
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {QUICK.map((q) => (
            <Pressable
              key={q.label}
              onPress={() => nav.navigate(q.go[0], q.go[1])}
              style={{
                width: '47.5%',
                backgroundColor: c.surface2,
                borderRadius: 16,
                paddingVertical: 18,
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Ionicons name={q.icon} size={28} color={c.red} />
              <Text style={{ color: c.text, fontWeight: '700', fontSize: fs(14) }}>{q.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={{ color: c.text, fontSize: fs(20), fontWeight: '800', marginTop: 24, marginBottom: 12 }}>
          Popular Topics
        </Text>
        {popular.map((p) => (
          <Row key={p.id} icon={p.icon} title={p.title} subtitle={p.summary} onPress={() => nav.navigate('Doc', { pageId: p.id })} />
        ))}
      </ScrollView>
    </View>
  );
}
