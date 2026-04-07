// src/components/LiveBanner.js
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

export default function LiveBanner({ count, lastUpdated }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (count > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [count, pulseAnim]);

  if (count === 0) return null;

  const formatTime = (date) => {
    if (!date) return '';
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <View style={styles.banner}>
      <View style={styles.left}>
        <Animated.View style={[styles.dot, { opacity: pulseAnim }]} />
        <Text style={styles.text}>
          <Text style={styles.count}>{count}</Text>
          {` jogo${count !== 1 ? 's' : ''} ao vivo agora`}
        </Text>
      </View>
      {lastUpdated && (
        <Text style={styles.updated}>
          Atualizado {formatTime(lastUpdated)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: COLORS.liveDim,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.live + '30',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.live,
  },
  text: {
    fontSize: 12,
    color: COLORS.live,
    fontWeight: '600',
  },
  count: {
    fontWeight: '800',
  },
  updated: {
    fontSize: 10,
    color: COLORS.live + '80',
  },
});
