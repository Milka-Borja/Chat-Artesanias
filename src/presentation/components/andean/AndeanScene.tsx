import React from 'react';
import { View, StyleSheet } from 'react-native';
import { neoAndeanTheme } from '../../theme/neoAndeanTheme';

/**
 * Escena andina simple
 * Incluye: sol andino (círculos concéntricos con rayos triangulares),
 * montañas escalonadas y base escalonada
 */
export const AndeanScene: React.FC<{
  height?: number;
  width?: number;
  showMountains?: boolean;
  style?: any;
}> = ({ height = 250, width = '100%', showMountains = true, style }) => {
  return (
    <View
      style={[
        {
          height,
          width,
          backgroundColor: neoAndeanTheme.colors.purpleDark,
          justifyContent: 'flex-start',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {/* Sol Andino - Centrado en la parte superior */}
      {/* Círculo exterior naranja */}
      <View
        style={{
          position: 'absolute',
          top: 15,
          width: 70,
          height: 70,
          borderRadius: 35,
          borderWidth: 3,
          borderColor: neoAndeanTheme.colors.orange,
        }}
      />

      {/* Círculo medio rosa */}
      <View
        style={{
          position: 'absolute',
          top: 23,
          width: 54,
          height: 54,
          borderRadius: 27,
          borderWidth: 2,
          borderColor: neoAndeanTheme.colors.pink,
        }}
      />

      {/* Círculo interior amarillo */}
      <View
        style={{
          position: 'absolute',
          top: 31,
          width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: neoAndeanTheme.colors.yellow,
        }}
      />

      {/* Rayos del sol (triángulos) */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
        <View
          key={`ray-${angle}`}
          style={{
            position: 'absolute',
            top: 15,
            alignSelf: 'center',
            width: 0,
            height: 0,
            borderLeftWidth: 4,
            borderRightWidth: 4,
            borderTopWidth: 10,
            borderBottomWidth: 0,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderTopColor: neoAndeanTheme.colors.yellow,
            transform: [
              { rotate: `${angle}deg` },
              { translateY: -50 },
            ],
          }}
        />
      ))}

      {/* Montañas escalonadas */}
      {showMountains && (
        <>
          {/* Montaña izquierda - morado medio */}
          <View
            style={{
              position: 'absolute',
              bottom: 60,
              left: 20,
              width: 0,
              height: 0,
              borderLeftWidth: 40,
              borderRightWidth: 40,
              borderBottomWidth: 80,
              borderLeftColor: 'transparent',
              borderRightColor: 'transparent',
              borderBottomColor: neoAndeanTheme.colors.purpleMid,
            }}
          />

          {/* Montaña derecha - violeta */}
          <View
            style={{
              position: 'absolute',
              bottom: 60,
              right: 60,
              width: 0,
              height: 0,
              borderLeftWidth: 50,
              borderRightWidth: 50,
              borderBottomWidth: 100,
              borderLeftColor: 'transparent',
              borderRightColor: 'transparent',
              borderBottomColor: neoAndeanTheme.colors.violet,
            }}
          />
        </>
      )}

      {/* Base escalonada */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          height: 40,
          backgroundColor: neoAndeanTheme.colors.green,
          borderTopWidth: 8,
          borderTopColor: neoAndeanTheme.colors.orange,
        }}
      />
    </View>
  );
};
