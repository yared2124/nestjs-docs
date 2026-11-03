import React from 'react';
import { ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Header, IconButton, Row } from '../components/ui';
import { SECTIONS, getSection } from '../data/docs';

export function DocsScreen() {
  const nav = useNavigation<any>();
  const { c } = useApp();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header
        title="Documentation"
        left={<IconButton name="arrow-back" onPress={() => nav.goBack()} />}
        right={<IconButton name="search" onPress={() => nav.navigate('Tabs', { screen: 'Search' })} />}
      />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {SECTIONS.map((sec) => (
          <Row
            key={sec.id}
            icon={sec.icon}
            title={sec.title}
            subtitle={sec.subtitle}
            onPress={() =>
              sec.pages.length === 1
                ? nav.navigate('Doc', { pageId: sec.pages[0].id })
                : nav.navigate('Section', { sectionId: sec.id })
            }
          />
        ))}
      </ScrollView>
    </View>
  );
}

export function SectionScreen({ route }: any) {
  const nav = useNavigation<any>();
  const { c } = useApp();
  const section = getSection(route.params.sectionId) || SECTIONS[0];
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={section.title} left={<IconButton name="arrow-back" onPress={() => nav.goBack()} />} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {section.pages.map((p) => (
          <Row key={p.id} icon={p.icon} title={p.title} subtitle={p.summary} onPress={() => nav.navigate('Doc', { pageId: p.id })} />
        ))}
      </ScrollView>
    </View>
  );
}
