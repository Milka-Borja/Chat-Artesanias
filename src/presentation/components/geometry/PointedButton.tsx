import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { neoAndeanTheme } from '../../theme/neoAndeanTheme';

interface PointedButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: any;
  backgroundColor?: string;
  textColor?: string;
  disabled?: boolean;
  loading?: boolean;
}

/**
 * Botón con puntas laterales (hexágono alargado)
 * Usado para botones principales
 */
export const PointedButton: React.FC<PointedButtonProps> = ({
  children,
  onPress,
  style,
  backgroundColor = neoAndeanTheme.colors.purpleDark,
  textColor = neoAndeanTheme.colors.yellow,
  disabled = false,
  loading = false,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[
        {
          position: 'relative',
          alignItems: 'center',
          justifyContent: 'center',
          marginVertical: neoAndeanTheme.spacing.md,
        },
        style,
      ]}
    >
      {/* Base del botón */}
      <View
        style={[
          styles.buttonBase,
          {
            backgroundColor,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        {children}
      </View>

      {/* Punta izquierda */}
      <View
        style={[
          styles.pointLeft,
          {
            borderTopColor: 'transparent',
            borderRightColor: backgroundColor,
            borderBottomColor: 'transparent',
            borderLeftColor: 'transparent',
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      />

      {/* Punta derecha */}
      <View
        style={[
          styles.pointRight,
          {
            borderTopColor: 'transparent',
            borderLeftColor: backgroundColor,
            borderBottomColor: 'transparent',
            borderRightColor: 'transparent',
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonBase: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
  },
  pointLeft: {
    position: 'absolute',
    left: -10,
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 10,
    borderLeftWidth: 0,
  },
  pointRight: {
    position: 'absolute',
    right: -10,
    width: 0,
    height: 0,
    borderTopWidth: 10,
    borderLeftWidth: 10,
    borderBottomWidth: 10,
    borderRightWidth: 0,
  },
});
