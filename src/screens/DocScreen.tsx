import React from 'react';
import { Image, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Header, IconButton, PrimaryButton } from '../components/ui';
import { ALL_PAGES, Block, getPage } from '../data/docs';

function CodeBlock({ code }: { code: string }) {
  const { c, fs } = useApp();
  const [copied, setCopied] = React.useState(false);
  return (
    <View style={{ backgroundColor: c.code, borderRadius: 12, padding: 14, marginVertical: 10 }}>
      <Pressable
        hitSlop={10}
        style={{ position: 'absolute', right: 10, top: 10, zIndex: 1 }}
        onPress={async () => {
          await Clipboard.setStringAsync(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={18} color={copied ? '#22C55E' : '#A1A1AA'} />
      </Pressable>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Text style={{ color: '#F4F4F5', fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontSize: fs(13), paddingRight: 28, lineHeight: fs(19) }}>
          {code}
        </Text>
      </ScrollView>
    </View>
  );
}

function Render({ b }: { b: Block }) {
  const { c, fs } = useApp();
  switch (b.t) {
    case 'h':
      return (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 22, marginBottom: 6 }}>
          <View style={{ width: 4, height: fs(22), backgroundColor: c.red, borderRadius: 2 }} />
          <Text style={{ color: c.text, fontSize: fs(20), fontWeight: '800', flex: 1 }}>{b.text}</Text>
        </View>
      );
    case 'p':
      return <Text style={{ color: c.text, fontSize: fs(16), lineHeight: fs(24), marginVertical: 6 }}>{b.text}</Text>;
    case 'check':
      return (
        <View style={{ gap: 10, marginVertical: 8 }}>
          {b.items.map((i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="checkmark-circle" size={22} color={c.red} />
              <Text style={{ color: c.text, fontSize: fs(16) }}>{i}</Text>
            </View>
          ))}
        </View>
      );
    case 'list':
      return (
        <View style={{ gap: 8, marginVertical: 8 }}>
          {b.items.map((i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
              <Text style={{ color: c.red, fontSize: fs(16) }}>•</Text>
              <Text style={{ color: c.text, fontSize: fs(16), lineHeight: fs(23), flex: 1 }}>{i}</Text>
            </View>
          ))}
        </View>
      );
    case 'code':
      return <CodeBlock code={b.code} />;
  }
}

export default function DocScreen({ route }: any) {
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { c, fs, isBookmarked, toggleBookmark, cycleTextSize } = useApp();
  const page = getPage(route.params.pageId)!;
  const idx = ALL_PAGES.findIndex((p) => p.id === page.id);
  const prev = ALL_PAGES[idx - 1];
  const next = ALL_PAGES[idx + 1];
  const saved = isBookmarked(page.id);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header
        left={<IconButton name="arrow-back" onPress={() => nav.goBack()} />}
        right={
          <>
            <IconButton name={saved ? 'bookmark' : 'bookmark-outline'} color={saved ? c.red : c.text} onPress={() => toggleBookmark(page.id)} />
            <IconButton name="text" onPress={cycleTextSize} />
          </>
        }
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <Text style={{ color: c.text, fontSize: fs(32), fontWeight: '900' }}>{page.title}</Text>
        <View style={{ width: '100%', aspectRatio: 528 / 198, borderRadius: 16, overflow: 'hidden', marginTop: 12, backgroundColor: '#080509' }}>
          <Image
            source={require('../../assets/nestjs-banner.png')}
            resizeMode="contain"
            style={{ width: '100%', height: '100%' }}
          />
        </View>
        <Text style={{ color: c.sub, fontSize: fs(16), marginTop: 8, marginBottom: 14, lineHeight: fs(23) }}>{page.summary}</Text>
        {page.blocks.map((b, i) => (
          <Render key={i} b={b} />
        ))}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 12, padding: 16, paddingBottom: insets.bottom + 12, borderTopWidth: 1, borderTopColor: c.border }}>
        <Pressable
          disabled={!prev}
          onPress={() => nav.replace('Doc', { pageId: prev!.id })}
          style={{ flex: 1, height: 46, borderRadius: 23, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', opacity: prev ? 1 : 0.4 }}
        >
          <Text style={{ color: c.text, fontWeight: '700' }}>Previous</Text>
        </Pressable>
        <PrimaryButton flex label={next ? 'Next' : 'Done'} onPress={() => (next ? nav.replace('Doc', { pageId: next.id }) : nav.goBack())} />
      </View>
    </View>
  );
}
