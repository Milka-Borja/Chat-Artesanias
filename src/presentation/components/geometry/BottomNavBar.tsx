import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { neoAndeanTheme } from '../../theme/neoAndeanTheme';
import { DiamondIcon } from './DiamondIcon';
import { ChakanaIcon } from './ChakanaIcon';

interface BottomNavBarProps {
  activeTab: 'catalog' | 'chats';
  onTabChange: (tab: 'catalog' | 'chats') => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab,
  onTabChange,
}) => {
  return (
    <View style={styles.container}>
      {/* Catalog */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => onTabChange('catalog')}
      >
        {activeTab === 'catalog' ? (
          <DiamondIcon size={40} backgroundColor={neoAndeanTheme.colors.yellow}>
            <ChakanaIcon size={18} color={neoAndeanTheme.colors.purpleDark} />
          </DiamondIcon>
        ) : (
          <Feather name="grid" size={24} color={neoAndeanTheme.colors.creamDark} />
        )}
        <Text style={[styles.label, activeTab === 'catalog' && styles.labelActive]}>
          Catálogo
        </Text>
      </TouchableOpacity>

      {/* Chats */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => onTabChange('chats')}
      >
        <Feather
          name="message-circle"
          size={24}
          color={activeTab === 'chats' ? neoAndeanTheme.colors.yellow : neoAndeanTheme.colors.creamDark}
        />
        <Text style={[styles.label, activeTab === 'chats' && styles.labelActive]}>
          Chats
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: neoAndeanTheme.colors.purpleDark,
    borderTopWidth: 2,
    borderTopColor: neoAndeanTheme.colors.yellow,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  label: {
    fontSize: 11,
    color: neoAndeanTheme.colors.creamDark,
    marginTop: 4,
    fontWeight: '500',
  },
  labelActive: {
    color: neoAndeanTheme.colors.yellow,
    fontWeight: '700',
  },
});
