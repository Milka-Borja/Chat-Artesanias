import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { neoAndeanTheme } from '../../theme/neoAndeanTheme';

interface ParallelogramChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  textColor?: string;
  backgroundColor?: string;
  skewAngle?: number;
}

/**
 * Chip en forma de paralelogramo o flecha
 * Usado en filtros, categorías y respuestas rápidas
 */
export const ParallelogramChip: React.FC<ParallelogramChipProps> = ({
  label,
  selected = false,
  onPress,
  textColor = neoAndeanTheme.colors.textPrimary,
  backgroundColor = selected ? neoAndeanTheme.colors.yellow : neoAndeanTheme.colors.creamDark,
  skewAngle = 10,
}) => {
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor,
          transform: [{ skewX: `${skewAngle}deg` }],
        },
      ]}
      onTouchEnd={onPress}
    >
      <Text
        style={[
          styles.text,
          {
            color: textColor,
            transform: [{ skewX: `${-skewAngle}deg` }],
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    marginVertical: 8,
    borderRadius: 4,
  },
  text: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});
