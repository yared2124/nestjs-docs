import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { IconName } from '../data/docs';

export function Logo({ size = 96 }: { size?: number }) {
  const { c } = useApp();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: c.red,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: '#fff', fontWeight: '900', fontSize: size * 0.55 }}>N</Text>
    </View>
  );
}

export function IconBadge({ name, size = 40 }: { name: IconName; size?: number }) {
  const { c } = useApp();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: c.surface2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name={name} size={size * 0.52} color={c.red} />
    </View>
  );
}

export function Row({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  onPress: () => void;
}) {
  const { c, fs } = useApp();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.row, { backgroundColor: c.surface, opacity: pressed ? 0.7 : 1 }]}
    >
      <IconBadge name={icon} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.text, fontSize: fs(16), fontWeight: '700' }}>{title}</Text>
        {!!subtitle && (
          <Text numberOfLines={1} style={{ color: c.sub, fontSize: fs(13), marginTop: 2 }}>
            {subtitle}
          </Text>
        )}
      </View>
      <Ionicons name="chevron-forward" size={18} color={c.sub} />
    </Pressable>
  );
}

export function Header({
  title,
  left,
  right,
  style,
}: {
  title?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  style?: ViewStyle;
}) {
  const { c } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: insets.top + 8 }, style]}>
      <View style={s.slot}>{left}</View>
      <Text style={{ color: c.text, fontSize: 18, fontWeight: '800' }}>{title}</Text>
      <View style={[s.slot, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

export function IconButton({ name, onPress, color }: { name: IconName; onPress: () => void; color?: string }) {
  const { c } = useApp();
  return (
    <Pressable onPress={onPress} hitSlop={10} style={{ padding: 4 }}>
      <Ionicons name={name} size={24} color={color ?? c.text} />
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, flex }: { label: string; onPress: () => void; flex?: boolean }) {
  const { c } = useApp();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: c.red, opacity: pressed ? 0.8 : 1 },
        flex ? { flex: 1 } : null,
      ]}
    >
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useApp();
  return (
    <Pressable onPress={onPress} style={[s.chip, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Text style={{ color: c.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, marginBottom: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 10 },
  slot: { width: 72, flexDirection: 'row', alignItems: 'center', gap: 12 },
  btn: { height: 46, borderRadius: 23, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, borderWidth: 1 },
});
