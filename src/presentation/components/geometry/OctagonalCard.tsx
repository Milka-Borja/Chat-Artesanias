import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { neoAndeanTheme } from '../../theme/neoAndeanTheme';

interface OctagonalCardProps {
  children?: React.ReactNode;
  style?: any;
  onPress?: () => void;
  selected?: boolean;
  backgroundColor?: string;
  borderColor?: string;
}

/**
 * Tarjeta octagonal con esquinas cortadas (14 px)
 * Usado en tarjetas destacadas y selector de rol
 */
export const OctagonalCard: React.FC<OctagonalCardProps> = ({
  children,
  style,
  onPress,
  selected = false,
  backgroundColor = neoAndeanTheme.colors.white,
  borderColor = neoAndeanTheme.colors.purpleDark,
}) => {
  const cornerCut = 14;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={[
        styles.container,
        {
          borderColor: selected ? borderColor : neoAndeanTheme.colors.creamDark,
          borderWidth: selected ? 2 : 1,
          backgroundColor,
        },
        style,
      ]}
    >
      {/* Esquinas cortadas */}
      {/* Superior izquierda */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: cornerCut,
          height: cornerCut,
          backgroundColor: neoAndeanTheme.colors.cream,
          borderBottomRightRadius: 4,
        }}
      />

      {/* Superior derecha */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: cornerCut,
          height: cornerCut,
          backgroundColor: neoAndeanTheme.colors.cream,
          borderBottomLeftRadius: 4,
        }}
      />

      {/* Inferior izquierda */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: cornerCut,
          height: cornerCut,
          backgroundColor: neoAndeanTheme.colors.cream,
          borderTopRightRadius: 4,
        }}
      />

      {/* Inferior derecha */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: cornerCut,
          height: cornerCut,
          backgroundColor: neoAndeanTheme.colors.cream,
          borderTopLeftRadius: 4,
        }}
      />

      <View
        style={{
          flex: 1,
          padding: neoAndeanTheme.spacing.lg,
        }}
      >
        {children}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    minHeight: 100,
  },
});
