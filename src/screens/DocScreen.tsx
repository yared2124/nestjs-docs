import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Image, Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Header, IconButton, PrimaryButton } from '../components/ui';
import { CodeBlock } from '../components/CodeBlock';
import { ALL_PAGES, Block, findPageByPath, getPage } from '../data/docs';

interface FormattedTextProps {
  text: string;
  style?: any;
  onNavigate?: (pageId: string) => void;
}

const FormattedText = React.memo(function FormattedText({ text, style, onNavigate }: FormattedTextProps) {
  const { c, fs } = useApp();

  const handleLinkPress = useCallback(
    (href?: string) => {
      if (!href) return;
      const targetPage = findPageByPath(href);
      if (targetPage && onNavigate) {
        onNavigate(targetPage.id);
      } else {
        let externalUrl = href;
        if (externalUrl.startsWith('/')) {
          externalUrl = `https://docs.nestjs.com${externalUrl}`;
        }
        Linking.openURL(externalUrl).catch(() => {});
      }
    },
    [onNavigate],
  );

  // Fast path: if no markdown formatting, render plain Text immediately
  if (!text.includes('**') && !text.includes('`') && !text.includes('[')) {
    return <Text style={style}>{text}</Text>;
  }

  const tokens = useMemo(() => {
    const parts: { t: 'text' | 'bold' | 'code' | 'link'; str: string; href?: string }[] = [];
    const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ t: 'text', str: text.slice(lastIndex, match.index) });
      }
      const raw = match[0];
      if (raw.startsWith('**') && raw.endsWith('**')) {
        parts.push({ t: 'bold', str: raw.slice(2, -2) });
      } else if (raw.startsWith('`') && raw.endsWith('`')) {
        parts.push({ t: 'code', str: raw.slice(1, -1) });
      } else if (raw.startsWith('[')) {
        const linkMatch = raw.match(/\[([^\]]+)\]\(([^)]+)\)/);
        if (linkMatch) {
          parts.push({ t: 'link', str: linkMatch[1], href: linkMatch[2] });
        } else {
          parts.push({ t: 'text', str: raw });
        }
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      parts.push({ t: 'text', str: text.slice(lastIndex) });
    }
    return parts;
  }, [text]);

  return (
    <Text style={style}>
      {tokens.map((tok, idx) => {
        if (tok.t === 'bold') {
          return (
            <Text key={idx} style={{ fontWeight: '800', color: c.text }}>
              {tok.str}
            </Text>
          );
        }
        if (tok.t === 'code') {
          return (
            <Text
              key={idx}
              style={{
                fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
                backgroundColor: c.surface2,
                color: c.red,
                fontSize: Math.round((style?.fontSize || fs(15)) * 0.9),
                fontWeight: '600',
              }}
            >
              {' '}{tok.str}{' '}
            </Text>
          );
        }
        if (tok.t === 'link') {
          return (
            <Text
              key={idx}
              onPress={() => handleLinkPress(tok.href)}
              style={{
                color: c.red,
                fontWeight: '700',
                textDecorationLine: 'underline',
              }}
            >
              {tok.str}
            </Text>
          );
        }
        return <Text key={idx}>{tok.str}</Text>;
      })}
    </Text>
  );
});

const CalloutBlock = React.memo(function CalloutBlock({
  kind,
  text,
  onNavigate,
}: {
  kind?: 'info' | 'warning' | 'tip';
  text: string;
  onNavigate?: (pageId: string) => void;
}) {
  const { c, fs } = useApp();
  const isWarning = kind === 'warning';
  const accentColor = isWarning ? '#F59E0B' : c.red;
  const bgColor = isWarning ? '#F59E0B12' : (c.hero || '#E0234E12');
  const icon = isWarning ? 'warning' : 'information-circle';
  const label = isWarning ? 'Warning' : 'Hint';

  return (
    <View style={{ backgroundColor: bgColor, borderLeftWidth: 4, borderLeftColor: accentColor, borderRadius: 10, padding: 14, marginVertical: 10, gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name={icon} size={18} color={accentColor} />
        <Text style={{ color: accentColor, fontWeight: '800', fontSize: fs(13), textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </Text>
      </View>
      <FormattedText text={text} onNavigate={onNavigate} style={{ color: c.text, fontSize: fs(15), lineHeight: fs(22) }} />
    </View>
  );
});

const TableBlock = React.memo(function TableBlock({
  headers,
  rows,
  onNavigate,
}: {
  headers: string[];
  rows: string[][];
  onNavigate?: (pageId: string) => void;
}) {
  const { c, fs } = useApp();

  return (
    <View style={{ marginVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: c.border, overflow: 'hidden' }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={true}>
        <View>
          <View style={{ flexDirection: 'row', backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c.border }}>
            {headers.map((h, i) => (
              <View key={i} style={{ minWidth: 120, padding: 12, borderRightWidth: i < headers.length - 1 ? 1 : 0, borderRightColor: c.border }}>
                <Text style={{ color: c.text, fontWeight: '800', fontSize: fs(13) }}>{h}</Text>
              </View>
            ))}
          </View>
          {rows.map((row, rIdx) => (
            <View
              key={rIdx}
              style={{
                flexDirection: 'row',
                backgroundColor: rIdx % 2 === 0 ? 'transparent' : c.surface2 + '40',
                borderBottomWidth: rIdx < rows.length - 1 ? 1 : 0,
                borderBottomColor: c.border,
              }}
            >
              {row.map((cell, cIdx) => (
                <View key={cIdx} style={{ minWidth: 120, padding: 12, borderRightWidth: cIdx < row.length - 1 ? 1 : 0, borderRightColor: c.border }}>
                  <FormattedText text={cell} onNavigate={onNavigate} style={{ color: c.text, fontSize: fs(13), lineHeight: fs(18) }} />
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
});

const HeadingBlock = React.memo(function HeadingBlock({ text, level = 2 }: { text: string; level?: number }) {
  const { c, fs } = useApp();
  const fontSize = level === 1 ? fs(24) : level === 2 ? fs(20) : level === 3 ? fs(18) : fs(16);
  const marginTop = level <= 2 ? 24 : 16;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop, marginBottom: 8 }}>
      <View style={{ width: 4, height: fontSize * 0.9, backgroundColor: c.red, borderRadius: 2 }} />
      <Text style={{ color: c.text, fontSize, fontWeight: '800', flex: 1 }}>{text}</Text>
    </View>
  );
});

const Render = React.memo(function Render({
  b,
  onNavigate,
}: {
  b: Block;
  onNavigate: (pageId: string) => void;
}) {
  const { c, fs } = useApp();

  switch (b.t) {
    case 'h':
      return <HeadingBlock text={b.text} level={b.level} />;
    case 'p':
      return <FormattedText text={b.text} onNavigate={onNavigate} style={{ color: c.text, fontSize: fs(16), lineHeight: fs(24), marginVertical: 6 }} />;
    case 'check':
      return (
        <View style={{ gap: 10, marginVertical: 8 }}>
          {b.items.map((i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="checkmark-circle" size={22} color={c.red} />
              <FormattedText text={i} onNavigate={onNavigate} style={{ color: c.text, fontSize: fs(16), flex: 1 }} />
            </View>
          ))}
        </View>
      );
    case 'list':
      return (
        <View style={{ gap: 8, marginVertical: 8 }}>
          {b.items.map((i, idx) => (
            <View key={idx} style={{ flexDirection: 'row', gap: 10 }}>
              <Text style={{ color: c.red, fontSize: fs(16), fontWeight: '700' }}>
                {b.ordered ? `${idx + 1}.` : '•'}
              </Text>
              <FormattedText text={i} onNavigate={onNavigate} style={{ color: c.text, fontSize: fs(16), lineHeight: fs(23), flex: 1 }} />
            </View>
          ))}
        </View>
      );
    case 'callout':
      return <CalloutBlock kind={b.kind} text={b.text} onNavigate={onNavigate} />;
    case 'table':
      return <TableBlock headers={b.headers} rows={b.rows} onNavigate={onNavigate} />;
    case 'code':
      return <CodeBlock code={b.code} filename={b.filename} lang={b.lang} />;
  }
});

export default function DocScreen({ route }: any) {
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { c, fs, textSize, increaseTextSize, decreaseTextSize, isBookmarked, toggleBookmark } = useApp();
  const flatListRef = useRef<FlatList>(null);
  const pinchDistance = useRef<number | null>(null);

  // Maintain active pageId in state for instantaneous switching without screen remount
  const [pageId, setPageId] = useState<string>(route.params?.pageId || 'first-steps');

  useEffect(() => {
    if (route.params?.pageId && route.params.pageId !== pageId) {
      setPageId(route.params.pageId);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    }
  }, [route.params?.pageId]);

  const page = useMemo(() => getPage(pageId) || ALL_PAGES[0], [pageId]);
  const idx = useMemo(() => ALL_PAGES.findIndex((p) => p.id === page.id), [page.id]);
  const prev = idx > 0 ? ALL_PAGES[idx - 1] : undefined;
  const next = idx >= 0 && idx < ALL_PAGES.length - 1 ? ALL_PAGES[idx + 1] : undefined;
  const saved = isBookmarked(page.id);

  const goToPage = useCallback(
    (newId: string) => {
      setPageId(newId);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    },
    [],
  );

  const renderHeader = useMemo(
    () => (
      <View style={{ marginBottom: 12 }}>
        {page.sectionTitle ? (
          <Text
            style={{
              color: c.red,
              fontSize: fs(12),
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: 1.2,
              marginBottom: 4,
            }}
          >
            {page.sectionTitle}
          </Text>
        ) : null}
        <Text style={{ color: c.text, fontSize: fs(30), fontWeight: '900', lineHeight: fs(36) }}>
          {page.title}
        </Text>
        <View
          style={{
            width: '100%',
            aspectRatio: 528 / 198,
            borderRadius: 16,
            overflow: 'hidden',
            marginTop: 12,
            backgroundColor: '#080509',
          }}
        >
          <Image
            source={require('../../assets/nestjs-banner.png')}
            resizeMode="contain"
            style={{ width: '100%', height: '100%' }}
          />
        </View>
        <Text style={{ color: c.sub, fontSize: fs(15), marginTop: 10, marginBottom: 14, lineHeight: fs(22) }}>
          {page.summary}
        </Text>
      </View>
    ),
    [page.id, page.sectionTitle, page.title, page.summary, c, fs],
  );

  const renderFooter = useMemo(
    () => (
      <View style={{ marginTop: 28, marginBottom: 20 }}>
        {/* Official Documentation & Learn More Card */}
        <View
          style={{
            backgroundColor: c.surface,
            borderRadius: 16,
            padding: 18,
            borderWidth: 1,
            borderColor: c.border,
            gap: 12,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="globe-outline" size={20} color={c.red} />
            <Text style={{ color: c.text, fontSize: fs(16), fontWeight: '800' }}>
              Learn More on Official NestJS Docs
            </Text>
          </View>

          <Text style={{ color: c.sub, fontSize: fs(13), lineHeight: fs(19) }}>
            Explore live interactive examples or read this chapter on the official website:
          </Text>

          <Pressable
            onPress={() => Linking.openURL(`https://docs.nestjs.com${page.path || ''}`).catch(() => {})}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: c.hero,
              padding: 13,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: c.border,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ color: c.text, fontWeight: '800', fontSize: fs(13) }}>
                View "{page.title}" on docs.nestjs.com
              </Text>
              <Text numberOfLines={1} style={{ color: c.sub, fontSize: fs(11), marginTop: 2 }}>
                https://docs.nestjs.com{page.path || ''}
              </Text>
            </View>
            <Ionicons name="open-outline" size={17} color={c.red} />
          </Pressable>

          <Pressable
            onPress={() => Linking.openURL('https://github.com/nestjs/nest/tree/master/sample').catch(() => {})}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: c.surface2,
              padding: 13,
              borderRadius: 12,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ color: c.text, fontWeight: '700', fontSize: fs(13) }}>
                Official NestJS Code Samples
              </Text>
              <Text numberOfLines={1} style={{ color: c.sub, fontSize: fs(11), marginTop: 2 }}>
                github.com/nestjs/nest/tree/master/sample
              </Text>
            </View>
            <Ionicons name="logo-github" size={17} color={c.text} />
          </Pressable>
        </View>
      </View>
    ),
    [page.path, page.title, c, fs],
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header
        left={<IconButton name="arrow-back" onPress={() => nav.goBack()} />}
        right={
          <>
            <IconButton
              name="open-outline"
              color={c.text}
              onPress={() => {
                const url = `https://docs.nestjs.com${page.path || ''}`;
                Linking.openURL(url).catch(() => {});
              }}
            />
            <IconButton
              name={saved ? 'bookmark' : 'bookmark-outline'}
              color={saved ? c.red : c.text}
              onPress={() => toggleBookmark(page.id)}
            />
          </>
        }
      />
      <View
        style={{
          minHeight: 44,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 8,
          paddingHorizontal: 16,
          paddingBottom: 8,
        }}
      >
        <Text style={{ color: c.sub, fontSize: fs(12), marginRight: 4 }}>Text size · Pinch to zoom</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Decrease text size"
          disabled={textSize === 'Small'}
          onPress={decreaseTextSize}
          style={{
            width: 34,
            height: 34,
            borderRadius: 17,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.surface,
            opacity: textSize === 'Small' ? 0.45 : 1,
          }}
        >
          <Ionicons name="remove" size={20} color={c.text} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Increase text size"
          disabled={textSize === 'Large'}
          onPress={increaseTextSize}
          style={{
            width: 34,
            height: 34,
            borderRadius: 17,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.surface,
            opacity: textSize === 'Large' ? 0.45 : 1,
          }}
        >
          <Ionicons name="add" size={20} color={c.text} />
        </Pressable>
      </View>
      <FlatList<Block>
        ref={flatListRef}
        onTouchStart={(event) => {
          const { touches } = event.nativeEvent;
          if (touches.length === 2) {
            const dx = touches[0].pageX - touches[1].pageX;
            const dy = touches[0].pageY - touches[1].pageY;
            pinchDistance.current = Math.hypot(dx, dy);
          }
        }}
        onTouchMove={(event) => {
          const { touches } = event.nativeEvent;
          if (touches.length !== 2 || pinchDistance.current === null) return;

          const dx = touches[0].pageX - touches[1].pageX;
          const dy = touches[0].pageY - touches[1].pageY;
          const distance = Math.hypot(dx, dy);
          const scaleChange = distance / pinchDistance.current;

          if (scaleChange > 1.15) {
            increaseTextSize();
            pinchDistance.current = distance;
          } else if (scaleChange < 0.87) {
            decreaseTextSize();
            pinchDistance.current = distance;
          }
        }}
        onTouchEnd={(event) => {
          if (event.nativeEvent.touches.length < 2) pinchDistance.current = null;
        }}
        onTouchCancel={() => {
          pinchDistance.current = null;
        }}
        data={page.blocks}
        keyExtractor={(_, index) => `${page.id}-${index}`}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        renderItem={({ item }) => <Render b={item} onNavigate={goToPage} />}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        showsVerticalScrollIndicator={true}
      />
      <View
        style={{
          flexDirection: 'row',
          gap: 12,
          padding: 16,
          paddingBottom: insets.bottom + 12,
          borderTopWidth: 1,
          borderTopColor: c.border,
          backgroundColor: c.bg,
        }}
      >
        <Pressable
          disabled={!prev}
          onPress={() => prev && goToPage(prev.id)}
          style={{
            flex: 1,
            height: 46,
            borderRadius: 23,
            backgroundColor: c.surface,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: prev ? 1 : 0.4,
          }}
        >
          <Text style={{ color: c.text, fontWeight: '700' }}>Previous</Text>
        </Pressable>
        <PrimaryButton
          flex
          label={next ? 'Next' : 'Done'}
          onPress={() => (next ? goToPage(next.id) : nav.goBack())}
        />
      </View>
    </View>
  );
}
