import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { Logo } from '../components/ui';
import { RED } from '../theme';

export default function SplashScreen({ navigation }: any) {
  useEffect(() => {
    const t = setTimeout(() => navigation.replace('Tabs'), 1600);
    return () => clearTimeout(t);
  }, [navigation]);

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0C', alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          bottom: -140,
          width: 460,
          height: 320,
          borderRadius: 230,
          backgroundColor: RED,
          opacity: 0.22,
        }}
      />
      <Logo size={120} />
      <Text style={{ color: '#fff', fontSize: 40, fontWeight: '900', marginTop: 20 }}>NestJS</Text>
      <Text style={{ color: RED, fontSize: 36, fontWeight: '900', marginTop: -4 }}>Docs</Text>
      <Text style={{ color: '#E4E4E7', fontSize: 16, marginTop: 10 }}>Learn. Build. Grow.</Text>
      <View style={{ position: 'absolute', bottom: 70, alignItems: 'center', gap: 10 }}>
        <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 3, borderColor: RED }} />
        <Text style={{ color: '#fff', fontSize: 13 }}>Offline Ready</Text>
      </View>
    </View>
  );
}
