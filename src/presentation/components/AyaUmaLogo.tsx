import React from 'react';
import { Image, StyleSheet } from 'react-native';

interface AyaUmaLogoProps {
  size?: number;
}

export const AyaUmaLogo: React.FC<AyaUmaLogoProps> = ({ size = 48 }) => {
  return (
    <Image
      source={require('../../../assets/aya-uma-logo.png')}
      style={[
        styles.logo,
        {
          width: size,
          height: size,
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  logo: {
    resizeMode: 'contain',
  },
});
