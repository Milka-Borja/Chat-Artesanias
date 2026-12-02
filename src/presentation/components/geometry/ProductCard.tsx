import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { neoAndeanTheme } from '../../theme/neoAndeanTheme';
import { SteppedContainer } from './SteppedContainer';

interface ProductCardProps {
  id?: string;
  imageUrl?: string | null;
  title: string;
  origin: string;
  material: string;
  artisanName: string;
  price: number;
  isOwn?: boolean;
  isFavorited?: boolean;
  onPress?: () => void;
  onToggleFavorite?: () => void;
  onConsult?: () => void;
  showConsultBtn?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id,
  imageUrl,
  title,
  origin,
  material,
  artisanName,
  price,
  isOwn = false,
  isFavorited = false,
  onPress,
  onToggleFavorite,
  onConsult,
  showConsultBtn = true,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={styles.container}
    >
      <View style={styles.cardWrapper}>
        {/* Barra amarilla vertical detrás */}
        <View style={styles.yellowBar} />

        {/* Imagen en arco */}
        {imageUrl && (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
          />
        )}
        {!imageUrl && (
          <View style={styles.imagePlaceholder}>
            <Feather name="image" size={32} color={neoAndeanTheme.colors.textSecondary} />
          </View>
        )}

        {/* Etiqueta precio rosa con puntas */}
        <View style={styles.priceTag}>
          <Text style={styles.priceText}>${price.toFixed(2)}</Text>
        </View>

        {/* Badge propia */}
        {isOwn && (
          <View style={styles.ownBadge}>
            <Feather name="check-circle" size={12} color={neoAndeanTheme.colors.green} />
            <Text style={styles.ownBadgeText}>Por ti</Text>
          </View>
        )}
      </View>

      {/* Información inferior */}
      <View style={styles.infoWrapper}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.meta}>
          {origin} · {material} · {artisanName}
        </Text>

        {/* Botón consultar */}
        {showConsultBtn && (
          <TouchableOpacity
            onPress={onConsult}
            style={styles.consultButton}
          >
            <Text style={styles.consultButtonText}>Consultar con el vendedor</Text>
            <Feather name="arrow-right" size={14} color={neoAndeanTheme.colors.yellow} />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: neoAndeanTheme.spacing.md,
    marginVertical: neoAndeanTheme.spacing.md,
    backgroundColor: neoAndeanTheme.colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: neoAndeanTheme.colors.purpleDark,
    overflow: 'hidden',
  },
  cardWrapper: {
    position: 'relative',
    height: 180,
    backgroundColor: neoAndeanTheme.colors.cream,
  },
  yellowBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 8,
    backgroundColor: neoAndeanTheme.colors.yellow,
  },
  image: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: neoAndeanTheme.colors.creamDark,
  },
  priceTag: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: neoAndeanTheme.colors.pink,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  priceText: {
    color: neoAndeanTheme.colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  ownBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: neoAndeanTheme.colors.yellow,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  ownBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: neoAndeanTheme.colors.textPrimary,
  },
  infoWrapper: {
    padding: neoAndeanTheme.spacing.md,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: neoAndeanTheme.colors.textPrimary,
    marginBottom: 4,
  },
  meta: {
    fontSize: 12,
    color: neoAndeanTheme.colors.textSecondary,
    marginBottom: neoAndeanTheme.spacing.sm,
  },
  consultButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: neoAndeanTheme.colors.purpleDark,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginTop: 8,
    gap: 6,
  },
  consultButtonText: {
    color: neoAndeanTheme.colors.yellow,
    fontWeight: '600',
    fontSize: 13,
  },
});
