import React from 'react';
import { View, StyleSheet } from 'react-native';

interface DiamondIconProps {
  children: React.ReactNode;
  size?: number;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
}

/**
 * Icono dentro de un rombo (cuadrado rotado 45°)
 * El icono se rota -45° para mantener orientación
 */
export const DiamondIcon: React.FC<DiamondIconProps> = ({
  children,
  size = 48,
  backgroundColor = '#FFC72C',
  borderColor,
  borderWidth = 2,
}) => {
  return (
    <View
      style={[
        styles.diamond,
        {
          width: size,
          height: size,
          backgroundColor,
          borderColor,
          borderWidth,
          transform: [{ rotate: '45deg' }],
        },
      ]}
    >
      <View
        style={[
          styles.innerContent,
          {
            transform: [{ rotate: '-45deg' }],
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  diamond: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
