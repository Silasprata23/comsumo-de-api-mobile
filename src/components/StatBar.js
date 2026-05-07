import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../styles/colors';
import { TYPOGRAPHY } from '../styles/typography';
import { SPACING, RADIUS } from '../styles/spacing';

const MAX_STAT = 255;

export default function StatBar({ label, value, color, accentColor }) {
  const animWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animWidth, {
      toValue: value / MAX_STAT,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const statColor =
    value >= 90 ? COLORS.success : value >= 50 ? COLORS.warning : COLORS.error;

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: accentColor || COLORS.primary }]}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: color || statColor,
              width: animWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  label: {
    fontFamily: TYPOGRAPHY.fonts.bold,
    fontSize: TYPOGRAPHY.sizes.xs,
    width: 52,
    textAlign: 'right',
    marginRight: SPACING.sm,
  },
  value: {
    fontFamily: TYPOGRAPHY.fonts.regular,
    fontSize: TYPOGRAPHY.sizes.base,
    color: COLORS.textPrimary,
    width: 36,
    marginRight: SPACING.sm,
  },
  track: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
});
