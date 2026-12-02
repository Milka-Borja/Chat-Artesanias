import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { theme } from '../theme/theme';

interface ClientQuickPromptsProps {
  productTitle: string;
  onSelectPrompt: (promptText: string) => void;
  disabled?: boolean;
}

export const ClientQuickPrompts: React.FC<ClientQuickPromptsProps> = ({
  productTitle,
  onSelectPrompt,
  disabled = false,
}) => {
  const prompts = [
    `Hola, el "${productTitle}" esta disponible para entrega inmediata?`,
    `Que materiales y tecnica artesanal se usaron en "${productTitle}"?`,
    `Realizan envios a otras provincias del Ecuador y cual es el costo?`,
    `Se puede solicitar un pedido personalizado de "${productTitle}"?`,
  ];

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Feather name="zap" size={14} color={theme.colors.primary} />
        <Text style={styles.title}>Opciones rapidas de consulta (Cliente)</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {prompts.map((text, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.chip, disabled && styles.chipDisabled]}
            disabled={disabled}
            onPress={() => onSelectPrompt(text)}
            activeOpacity={0.75}
          >
            <Text style={styles.chipText} numberOfLines={2}>
              {text}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: theme.spacing.xs,
    borderTopWidth: 2,
    borderTopColor: theme.colors.primary,
    backgroundColor: theme.colors.background,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: theme.spacing.md,
    marginBottom: 6,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  chipsRow: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  chip: {
    backgroundColor: theme.colors.accentYellow,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    maxWidth: 240,
    shadowColor: theme.colors.secondary,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 3,
  },
  chipDisabled: {
    opacity: 0.5,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textPrimary,
    lineHeight: 16,
  },
});