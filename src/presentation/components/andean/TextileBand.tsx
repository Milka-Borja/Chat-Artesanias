import React from 'react';
import { View, StyleSheet } from 'react-native';
import { neoAndeanTheme } from '../../theme/neoAndeanTheme';

/**
 * Franja textil de 12 px con rombos
 * Amarillo y rosa sobre morado, triángulos verdes y naranjas en los bordes
 * Repetida como tile bajo headers y al pie de pantallas de acceso
 */
export const TextileBand: React.FC<{ style?: any }> = ({ style }) => {
  const bandHeight = 12;
  const diamondSize = 8;

  return (
    <View
      style={[
        {
          height: bandHeight,
          backgroundColor: neoAndeanTheme.colors.purpleDark,
          flexDirection: 'row',
          alignItems: 'center',
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {/* Triángulos verdes y naranjas en los bordes */}
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: 6,
          borderRightWidth: 0,
          borderTopWidth: 6,
          borderBottomWidth: 0,
          borderLeftColor: 'transparent',
          borderTopColor: neoAndeanTheme.colors.green,
          marginRight: 2,
        }}
      />

      {/* Rombos amarillos y rosas */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
        <View
          key={`diamond-${idx}`}
          style={{
            width: diamondSize,
            height: diamondSize,
            backgroundColor: idx % 2 === 0 ? neoAndeanTheme.colors.yellow : neoAndeanTheme.colors.pink,
            transform: [{ rotate: '45deg' }],
            marginHorizontal: 3,
            marginVertical: 2,
          }}
        />
      ))}

      {/* Triángulo naranja en el borde derecho */}
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: 6,
          borderRightWidth: 0,
          borderTopWidth: 6,
          borderBottomWidth: 0,
          borderLeftColor: neoAndeanTheme.colors.orange,
          borderTopColor: 'transparent',
          marginLeft: 2,
          marginRight: 0,
        }}
      />
    </View>
  );
};
