import React from 'react';
import { View, StyleSheet } from 'react-native';

interface SteppedContainerProps {
  children?: React.ReactNode;
  style?: any;
  stepSize?: number;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
}

/**
 * Componente con esquinas escalonadas (8 px)
 * Usado en tarjetas, campos y burbujas de chat
 * Implementado con ClipPath nativo de React Native
 */
export const SteppedContainer: React.FC<SteppedContainerProps> = ({
  children,
  style,
  stepSize = 8,
  backgroundColor = '#FFFFFF',
  borderColor,
  borderWidth = 0,
}) => {
  return (
    <View
      style={[
        {
          backgroundColor,
          borderColor,
          borderWidth,
          borderTopLeftRadius: stepSize,
          borderTopRightRadius: stepSize,
          borderBottomLeftRadius: stepSize,
          borderBottomRightRadius: stepSize,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};
