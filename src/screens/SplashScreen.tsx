import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Logo } from '../components/ui';
import { RED } from '../theme';

export default function SplashScreen({ navigation }: any) {
  const { width, height } = useWindowDimensions();
  const spin = useRef(new Animated.Value(0)).current;
  const logoSize = Math.min(width * 0.56, height * 0.25);
  const titleSize = Math.min(width * 0.155, 62);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1100,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    animation.start();

    const timeout = setTimeout(() => navigation.replace('Tabs'), 1600);
    return () => {
      clearTimeout(timeout);
      animation.stop();
    };
  }, [navigation, spin]);

  const rotation = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <View
        pointerEvents="none"
        style={[
          styles.topRibbon,
          {
            width: width * 1.38,
            height: height * 0.28,
            top: -height * 0.1,
            left: -width * 0.48,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.topRibbonInner,
          {
            width: width * 1.42,
            height: height * 0.14,
            top: -height * 0.025,
            left: -width * 0.47,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.bottomGlow,
          {
            width: width * 1.65,
            height: height * 0.34,
            bottom: -height * 0.16,
            right: -width * 0.48,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.bottomRibbon,
          {
            width: width * 1.55,
            height: height * 0.19,
            bottom: -height * 0.12,
            right: -width * 0.49,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.lowerLeftGlow,
          {
            width: width * 0.75,
            height: height * 0.48,
            bottom: -height * 0.11,
            left: -width * 0.53,
          },
        ]}
      />

      <View style={[styles.brand, { top: height * 0.195 }]}>
        <Logo size={logoSize} />
        <Text style={[styles.wordmark, { fontSize: titleSize, lineHeight: titleSize * 1.08, marginTop: 8 }]}>
          <Text style={styles.wordmarkWhite}>Nest</Text>
          <Text style={styles.wordmarkRed}>JS</Text>
        </Text>
        <Text style={[styles.docs, { fontSize: titleSize * 0.72, lineHeight: titleSize * 0.88 }]}>Docs</Text>
        <Text style={[styles.tagline, { fontSize: Math.min(width * 0.058, 23) }]}>Learn. Build. Grow.</Text>
      </View>

      <View style={[styles.offline, { bottom: Math.max(height * 0.16, 92) }]}>
        <Animated.View style={[styles.spinner, { transform: [{ rotate: rotation }] }]} />
        <Text style={styles.offlineText}>Offline Ready</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    backgroundColor: '#080911',
  },
  topRibbon: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#D9003D',
    transform: [{ rotate: '-40deg' }],
  },
  topRibbonInner: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#59051F',
    transform: [{ rotate: '-40deg' }],
  },
  bottomGlow: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#7D062A',
    transform: [{ rotate: '-19deg' }],
  },
  bottomRibbon: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#F00043',
    transform: [{ rotate: '-19deg' }],
  },
  lowerLeftGlow: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#C60038',
    opacity: 0.78,
  },
  brand: {
    position: 'absolute',
    alignItems: 'center',
  },
  wordmark: {
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  wordmarkWhite: {
    color: '#FFFFFF',
  },
  wordmarkRed: {
    color: RED,
  },
  docs: {
    color: '#FFFFFF',
    fontWeight: '800',
    marginTop: 2,
  },
  tagline: {
    color: '#E4E4E7',
    fontWeight: '400',
    marginTop: 28,
  },
  offline: {
    position: 'absolute',
    alignItems: 'center',
    gap: 16,
  },
  spinner: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 5,
    borderColor: '#4B0C22',
    borderTopColor: RED,
    borderLeftColor: RED,
  },
  offlineText: {
    color: '#E4E4E7',
    fontSize: 18,
    fontWeight: '500',
  },
});
