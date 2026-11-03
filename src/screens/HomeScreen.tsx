import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Header, IconButton, Logo, Row } from '../components/ui';
import { IconName, ALL_PAGES, SECTIONS, getPage } from '../data/docs';

const QUICK: { label: string; icon: IconName; go: [string, object] }[] = [
  { label: 'Getting Started', icon: 'rocket', go: ['Doc', { pageId: 'first-steps' }] },
  { label: 'Fundamentals', icon: 'construct', go: ['Section', { sectionId: 'fundamentals' }] },
  { label: 'Security', icon: 'shield-checkmark', go: ['Section', { sectionId: 'security' }] },
  { label: 'Microservices', icon: 'hardware-chip', go: ['Section', { sectionId: 'microservices' }] },
];

export default function HomeScreen() {
  const nav = useNavigation<any>();
  const { c, dark, toggleDark, fs } = useApp();
  const popular = ['first-steps', 'controllers', 'providers', 'modules', 'guards', 'pipes']
    .map((id) => getPage(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header
        left={<IconButton name="menu" onPress={() => nav.navigate('Docs')} />}
        right={<IconButton name={dark ? 'moon' : 'sunny'} onPress={toggleDark} color={dark ? c.text : '#F59E0B'} />}
        title="NestJS Docs"
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View style={{ backgroundColor: c.hero, borderRadius: 22, padding: 18, overflow: 'hidden', borderWidth: 1, borderColor: c.border }}>
          <View style={{ position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: c.red, opacity: 0.08, right: -65, top: -85 }} />
          <View style={{ position: 'absolute', right: -24, bottom: -20, opacity: 0.24 }}>
            <Logo size={150} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#22C55E' }} />
            <Text style={{ color: c.red, fontSize: fs(12), fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' }}>
              Full Offline Reference ({ALL_PAGES.length} Chapters)
            </Text>
          </View>
          <Text style={{ color: c.text, fontSize: fs(22), lineHeight: fs(27), fontWeight: '900', width: '84%' }}>
            Complete official documentation for{' '}
            <Text style={{ color: c.red }}>NestJS</Text>
          </Text>
          <Text style={{ color: c.sub, fontSize: fs(12), lineHeight: fs(17), marginTop: 10, width: '80%' }}>
            {SECTIONS.length} sections, full code examples, diagrams, and instant offline search.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => nav.navigate('Docs')}
            style={({ pressed }) => ({
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              backgroundColor: c.red,
              borderRadius: 22,
              paddingHorizontal: 16,
              height: 40,
              marginTop: 14,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text style={{ color: '#fff', fontSize: fs(13), fontWeight: '800' }}>Explore All Sections</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </Pressable>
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
