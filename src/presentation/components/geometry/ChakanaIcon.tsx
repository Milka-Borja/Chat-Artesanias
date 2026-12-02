import React from 'react';
import { View, StyleSheet } from 'react-native';
import { neoAndeanTheme } from '../../theme/neoAndeanTheme';

/**
 * Chakana (cruz andina escalonada)
 * Icono reutilizable usado en:
 * - Ítem activo de navegación
 * - Botones principales
 * - Zona de subir foto
 */
export const ChakanaIcon: React.FC<{
  size?: number;
  color?: string;
  style?: any;
}> = ({ size = 24, color = neoAndeanTheme.colors.yellow, style }) => {
  const step = size / 6;

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          position: 'relative',
        },
        style,
      ]}
    >
      {/* Vertical */}
      <View
        style={{
          position: 'absolute',
          left: (size - step) / 2,
          top: 0,
          width: step,
          height: size,
          backgroundColor: color,
        }}
      />

      {/* Horizontal */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: (size - step) / 2,
          width: size,
          height: step,
          backgroundColor: color,
        }}
      />

      {/* Esquinas escalonadas - superior izquierda */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: step * 1.5,
          height: step * 1.5,
          borderColor: color,
          borderTopWidth: 2,
          borderLeftWidth: 2,
        }}
      />

      {/* Esquinas escalonadas - superior derecha */}
      <View
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          width: step * 1.5,
          height: step * 1.5,
          borderColor: color,
          borderTopWidth: 2,
          borderRightWidth: 2,
        }}
      />

      {/* Esquinas escalonadas - inferior izquierda */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: step * 1.5,
          height: step * 1.5,
          borderColor: color,
          borderBottomWidth: 2,
          borderLeftWidth: 2,
        }}
      />

      {/* Esquinas escalonadas - inferior derecha */}
      <View
        style={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          width: step * 1.5,
          height: step * 1.5,
          borderColor: color,
          borderBottomWidth: 2,
          borderRightWidth: 2,
        }}
      />
    </View>
  );
};
