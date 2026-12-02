import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { neoAndeanTheme } from '../../theme/neoAndeanTheme';
import { TextileBand } from './TextileBand';
import { AyaUmaLogo } from '../AyaUmaLogo';

interface CatalogHeaderProps {
  userName?: string;
  onSettingsPress?: () => void | Promise<void>;
}

export const CatalogHeader: React.FC<CatalogHeaderProps> = ({
  userName = 'Usuario',
  onSettingsPress,
}) => {
  return (
    <View style={styles.container}>
      {/* Logo + contenido */}
      <View style={styles.logoRow}>
        <View style={styles.logoBlock}>
          <View style={styles.yellowBlockSmall} />
          <AyaUmaLogo size={72} />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.greeting}>Hola, {userName}</Text>
          <Text style={styles.subtitle}>¿Qué artesanía buscas hoy?</Text>
        </View>

        <TouchableOpacity
          onPress={onSettingsPress}
          style={styles.settingsButton}
        >
          <Feather name="log-out" size={20} color={neoAndeanTheme.colors.white} />
        </TouchableOpacity>
      </View>

      <TextileBand />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: neoAndeanTheme.colors.purpleDark,
    paddingBottom: neoAndeanTheme.spacing.md,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: neoAndeanTheme.spacing.md,
    paddingVertical: neoAndeanTheme.spacing.md,
  },
  logoBlock: {
    position: 'relative',
    alignItems: 'center',
  },
  yellowBlockSmall: {
    position: 'absolute',
    width: 12,
    height: 80,
    backgroundColor: neoAndeanTheme.colors.yellow,
    zIndex: -1,
  },
  headerText: {
    flex: 1,
    marginLeft: neoAndeanTheme.spacing.md,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '700',
    color: neoAndeanTheme.colors.white,
  },
  subtitle: {
    fontSize: 13,
    color: neoAndeanTheme.colors.yellow,
    marginTop: 2,
  },
  settingsButton: {
    padding: neoAndeanTheme.spacing.md,
  },
});
