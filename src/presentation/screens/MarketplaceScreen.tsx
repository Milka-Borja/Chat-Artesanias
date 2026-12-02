import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { ChatRoom } from '../../domain/entities/ChatRoom';
import { CraftProduct } from '../../domain/entities/CraftProduct';
import { User } from '../../domain/entities/User';
import { AnimatedEntrance } from '../components/AnimatedEntrance';
import { neoAndeanTheme } from '../theme/neoAndeanTheme';
import { CatalogHeader } from '../components/andean/CatalogHeader';
import { ProductCard } from '../components/geometry/ProductCard';
import { BottomNavBar } from '../components/geometry/BottomNavBar';
import { SteppedContainer } from '../components/geometry/SteppedContainer';
import { TextileBand } from '../components/andean/TextileBand';
import { PointedButton } from '../components/geometry/PointedButton';
import { ChakanaIcon } from '../components/geometry/ChakanaIcon';
import { DiamondIcon } from '../components/geometry/DiamondIcon';

interface MarketplaceScreenProps {
  user: User;
  products: CraftProduct[];
  rooms: ChatRoom[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onOpenProductChat: (product: CraftProduct) => Promise<void>;
  onOpenExistingRoom: (room: ChatRoom) => void;
  onCreateProduct: (params: {
    title: string;
    originRegion: string;
    material: string;
    priceUsd: number;
    description: string;
    imageUri?: string | null;
  }) => Promise<void>;
  onError: (message: string) => void;
  onSignOut: () => Promise<void>;
}

export const MarketplaceScreen: React.FC<MarketplaceScreenProps> = ({
  user,
  products,
  rooms,
  loading,
  onRefresh,
  onOpenProductChat,
  onOpenExistingRoom,
  onCreateProduct,
  onError,
  onSignOut,
}) => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'catalog' | 'chats'>('catalog');
  const [showNewForm, setShowNewForm] = useState(false);
  const [title, setTitle] = useState('');
  const [originRegion, setOriginRegion] = useState('Otavalo, Imbabura');
  const [material, setMaterial] = useState('Lana de oveja y tinte natural');
  const [priceText, setPriceText] = useState('45');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingCraft, setSavingCraft] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const formScrollRef = useRef<ScrollView>(null);
  const originRef = useRef<TextInput>(null);
  const materialRef = useRef<TextInput>(null);
  const priceRef = useRef<TextInput>(null);
  const descRef = useRef<TextInput>(null);

  const filteredProducts = useMemo(() => {
    const normalize = (value: string) =>
      value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const query = normalize(searchQuery.trim());

    if (!query) return products;

    return products.filter((product) =>
      [
        product.title,
        product.originRegion,
        product.material,
        product.sellerName,
        product.description,
      ]
        .map(normalize)
        .some((value) => value.includes(query))
    );
  }, [products, searchQuery]);

  useEffect(() => {
    setActiveTab('catalog');
    setShowNewForm(false);
  }, [user.id]);

  const handleSelectTab = (tab: 'catalog' | 'chats') => {
    setActiveTab(tab);
    if (tab !== 'catalog') {
      setShowNewForm(false);
      setFormError(null);
    }
  };

  const scrollFormTo = (y: number) => {
    setTimeout(() => {
      formScrollRef.current?.scrollTo({ y, animated: true });
    }, 120);
  };

  const handlePickImage = async () => {
    setFormError(null);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        const message = 'Permite el acceso a tu galería para elegir una foto.';
        setFormError(message);
        onError(message);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.75,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setImageUri(result.assets[0].uri);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo seleccionar la foto.';
      setFormError(message);
      onError(message);
    }
  };

  const handleAddCraft = async () => {
    setFormError(null);

    if (!title.trim() || !originRegion.trim()) {
      const message = 'Completa el nombre de la artesanía y su origen.';
      setFormError(message);
      onError(message);
      return;
    }

    const parsedPrice = Number(priceText);
    setSavingCraft(true);
    try {
      await onCreateProduct({
        title,
        originRegion,
        material,
        priceUsd: Number.isNaN(parsedPrice) ? 25 : parsedPrice,
        description,
        imageUri,
      });
      setTitle('');
      setDescription('');
      setImageUri(null);
      setFormError(null);
      setShowNewForm(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'No se pudo guardar la artesanía.'
      );
    } finally {
      setSavingCraft(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={neoAndeanTheme.colors.purpleDark}
        translucent={false}
      />

      {/* Header NEO-ANDINO */}
      <CatalogHeader
        userName={(user.fullName || 'Usuario') as string}
        onSettingsPress={onSignOut}
      />

      {/* Formulario Vendedor */}
      {user.role === 'vendedor' && activeTab === 'catalog' && (
        <View style={styles.sellerSection}>
          <TouchableOpacity
            onPress={() => {
              setFormError(null);
              setShowNewForm((prev) => !prev);
            }}
            style={styles.toggleFormBtn}
          >
            <Feather
              name={showNewForm ? 'minus' : 'plus'}
              size={18}
              color={neoAndeanTheme.colors.yellow}
            />
            <Text style={styles.toggleFormText}>
              {showNewForm ? 'Ocultar' : 'Nueva artesanía'}
            </Text>
          </TouchableOpacity>

          {showNewForm && (
            <ScrollView
              ref={formScrollRef}
              style={styles.formContainer}
              contentContainerStyle={styles.formContent}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.formLabel}>Nombre de la artesanía</Text>
              <SteppedContainer
                backgroundColor={neoAndeanTheme.colors.white}
                borderColor={neoAndeanTheme.colors.purpleDark}
                borderWidth={1.5}
                style={styles.inputContainer}
              >
                <View style={styles.inputWithIcon}>
                  <DiamondIcon size={32} backgroundColor={neoAndeanTheme.colors.yellow}>
                    <Feather name="box" size={14} color={neoAndeanTheme.colors.textPrimary} />
                  </DiamondIcon>
                  <TextInput
                    style={styles.inputField}
                    placeholder="Ej. Sombrero de paja toquilla"
                    placeholderTextColor={neoAndeanTheme.colors.textSecondary}
                    value={title}
                    onChangeText={(value) => {
                      setTitle(value);
                      if (formError) setFormError(null);
                    }}
                    onFocus={() => scrollFormTo(0)}
                    returnKeyType="next"
                    onSubmitEditing={() => originRef.current?.focus()}
                  />
                </View>
              </SteppedContainer>

              <Text style={styles.formLabel}>Origen</Text>
              <SteppedContainer
                backgroundColor={neoAndeanTheme.colors.white}
                borderColor={neoAndeanTheme.colors.purpleDark}
                borderWidth={1.5}
                style={styles.inputContainer}
              >
                <View style={styles.inputWithIcon}>
                  <DiamondIcon size={32} backgroundColor={neoAndeanTheme.colors.green}>
                    <Feather name="map-pin" size={14} color={neoAndeanTheme.colors.white} />
                  </DiamondIcon>
                  <TextInput
                    ref={originRef}
                    style={styles.inputField}
                    placeholder="Ej. Montecristi, Manabí"
                    placeholderTextColor={neoAndeanTheme.colors.textSecondary}
                    value={originRegion}
                    onChangeText={(value) => {
                      setOriginRegion(value);
                      if (formError) setFormError(null);
                    }}
                    onFocus={() => scrollFormTo(60)}
                    returnKeyType="next"
                    onSubmitEditing={() => materialRef.current?.focus()}
                  />
                </View>
              </SteppedContainer>

              <Text style={styles.formLabel}>Material principal</Text>
              <SteppedContainer
                backgroundColor={neoAndeanTheme.colors.white}
                borderColor={neoAndeanTheme.colors.purpleDark}
                borderWidth={1.5}
                style={styles.inputContainer}
              >
                <View style={styles.inputWithIcon}>
                  <DiamondIcon size={32} backgroundColor={neoAndeanTheme.colors.orange}>
                    <Feather name="layers" size={14} color={neoAndeanTheme.colors.white} />
                  </DiamondIcon>
                  <TextInput
                    ref={materialRef}
                    style={styles.inputField}
                    placeholder="Ej. Lana de oveja"
                    placeholderTextColor={neoAndeanTheme.colors.textSecondary}
                    value={material}
                    onChangeText={setMaterial}
                    onFocus={() => scrollFormTo(120)}
                    returnKeyType="next"
                    onSubmitEditing={() => priceRef.current?.focus()}
                  />
                </View>
              </SteppedContainer>

              <Text style={styles.formLabel}>Precio (USD)</Text>
              <SteppedContainer
                backgroundColor={neoAndeanTheme.colors.white}
                borderColor={neoAndeanTheme.colors.purpleDark}
                borderWidth={1.5}
                style={styles.inputContainer}
              >
                <View style={styles.inputWithIcon}>
                  <DiamondIcon size={32} backgroundColor={neoAndeanTheme.colors.pink}>
                    <Feather name="dollar-sign" size={14} color={neoAndeanTheme.colors.white} />
                  </DiamondIcon>
                  <TextInput
                    ref={priceRef}
                    style={styles.inputField}
                    placeholder="45.00"
                    placeholderTextColor={neoAndeanTheme.colors.textSecondary}
                    keyboardType="decimal-pad"
                    value={priceText}
                    onChangeText={setPriceText}
                    onFocus={() => scrollFormTo(180)}
                    returnKeyType="next"
                    onSubmitEditing={() => descRef.current?.focus()}
                  />
                </View>
              </SteppedContainer>

              <Text style={styles.formLabel}>Descripción</Text>
              <SteppedContainer
                backgroundColor={neoAndeanTheme.colors.white}
                borderColor={neoAndeanTheme.colors.purpleDark}
                borderWidth={1.5}
                style={[styles.inputContainer, { minHeight: 100 }]}
              >
                <View style={styles.inputWithIcon}>
                  <DiamondIcon size={32} backgroundColor={neoAndeanTheme.colors.yellow}>
                    <Feather name="edit-3" size={14} color={neoAndeanTheme.colors.textPrimary} />
                  </DiamondIcon>
                  <TextInput
                    ref={descRef}
                    style={[styles.inputField, { marginTop: 8 }]}
                    placeholder="Describe tu artesanía..."
                    placeholderTextColor={neoAndeanTheme.colors.textSecondary}
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={4}
                    onFocus={() => scrollFormTo(240)}
                  />
                </View>
              </SteppedContainer>

              {/* Zona de foto */}
              <TouchableOpacity
                style={styles.photoZone}
                onPress={handlePickImage}
              >
                <ChakanaIcon size={32} color={neoAndeanTheme.colors.orange} />
                <Text style={styles.photoZoneText}>
                  {imageUri ? 'Cambiar foto' : 'Agregar foto'}
                </Text>
              </TouchableOpacity>

              {imageUri && (
                <View style={styles.previewContainer}>
                  <Image source={{ uri: imageUri }} style={styles.previewImage} />
                  <TouchableOpacity
                    style={styles.removePhotoBtn}
                    onPress={() => setImageUri(null)}
                  >
                    <Feather name="x" size={16} color={neoAndeanTheme.colors.pink} />
                  </TouchableOpacity>
                </View>
              )}

              {formError && (
                <View style={styles.formErrorBox}>
                  <Feather name="alert-circle" size={14} color={neoAndeanTheme.colors.pink} />
                  <Text style={styles.formErrorText}>{formError}</Text>
                </View>
              )}

              <PointedButton
                onPress={handleAddCraft}
                disabled={savingCraft}
                backgroundColor={neoAndeanTheme.colors.pink}
                style={styles.saveButton}
              >
                {savingCraft ? (
                  <ActivityIndicator color={neoAndeanTheme.colors.white} />
                ) : (
                  <View style={styles.saveButtonContent}>
                    <ChakanaIcon size={16} color={neoAndeanTheme.colors.white} />
                    <Text style={styles.saveButtonText}>Guardar artesanía</Text>
                  </View>
                )}
              </PointedButton>
            </ScrollView>
          )}
        </View>
      )}

      {/* Contenido principal */}
      {loading && products.length === 0 && rooms.length === 0 ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={neoAndeanTheme.colors.purpleDark} />
        </View>
      ) : activeTab === 'catalog' ? (
        <>
          <FlatList
            data={filteredProducts}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.catalogList}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              <View style={styles.catalogSearchSection}>
                <Text style={styles.catalogSearchLabel}>Buscar artesanías</Text>
                <View style={styles.catalogSearchInput}>
                  <Feather
                    name="search"
                    size={18}
                    color={neoAndeanTheme.colors.textSecondary}
                  />
                  <TextInput
                    accessibilityLabel="Buscar artesanías"
                    style={styles.catalogSearchField}
                    placeholder="Nombre, material, origen o artesano"
                    placeholderTextColor={neoAndeanTheme.colors.textSecondary}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    returnKeyType="search"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  {searchQuery.length > 0 && (
                    <TouchableOpacity
                      accessibilityLabel="Limpiar búsqueda"
                      onPress={() => setSearchQuery('')}
                      hitSlop={8}
                    >
                      <Feather
                        name="x-circle"
                        size={18}
                        color={neoAndeanTheme.colors.textSecondary}
                      />
                    </TouchableOpacity>
                  )}
                </View>
                <Text style={styles.catalogSearchCount}>
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'artesanía' : 'artesanías'}
                </Text>
              </View>
            }
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={onRefresh} />
            }
            numColumns={1}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <ChakanaIcon size={48} color={neoAndeanTheme.colors.purpleDark} />
                <Text style={styles.emptyText}>
                  {searchQuery.trim()
                    ? 'No encontramos artesanías con esa búsqueda'
                    : 'No hay artesanías registradas todavía'}
                </Text>
                {searchQuery.trim() ? (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Text style={styles.clearSearchText}>Limpiar búsqueda</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.emptySubtext}>Desliza para actualizar</Text>
                )}
              </View>
            }
            renderItem={({ item, index }) => {
              const isOwnCraft = item.sellerId === user.id;
              return (
                <AnimatedEntrance delay={index * 60} style={styles.productWrapper}>
                  <ProductCard
                    id={item.id}
                    imageUrl={item.imageUrl}
                    title={item.title}
                    origin={item.originRegion}
                    material={item.material}
                    artisanName={item.sellerName}
                    price={item.priceUsd}
                    isOwn={isOwnCraft}
                    onConsult={() => onOpenProductChat(item)}
                    showConsultBtn={user.role === 'cliente' && !isOwnCraft}
                  />
                </AnimatedEntrance>
              );
            }}
          />
        </>
      ) : (
        <FlatList
          data={rooms}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.chatsList}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <ChakanaIcon size={48} color={neoAndeanTheme.colors.purpleDark} />
              <Text style={styles.emptyText}>
                Aún no tienes conversaciones activas
              </Text>
              <Text style={styles.emptySubtext}>Consulta con un artesano</Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const counterpart =
              user.role === 'cliente' ? item.sellerName : item.clientName;
            const productImage = products.find(
              (product) => product.id === item.productId
            )?.imageUrl;
            return (
              <AnimatedEntrance delay={index * 60} style={styles.chatItemWrapper}>
                <SteppedContainer
                  backgroundColor={neoAndeanTheme.colors.white}
                  borderColor={neoAndeanTheme.colors.purpleDark}
                  borderWidth={1.5}
                  style={styles.chatCard}
                >
                  <View style={styles.chatCardContent}>
                    <View style={styles.chatProductRow}>
                      {productImage ? (
                        <Image
                          source={{ uri: productImage }}
                          style={styles.chatProductImage}
                        />
                      ) : (
                        <View style={styles.chatProductImagePlaceholder}>
                          <Feather
                            name="image"
                            size={24}
                            color={neoAndeanTheme.colors.textSecondary}
                          />
                        </View>
                      )}
                      <View style={styles.chatTextContent}>
                        <Text style={styles.chatProductTitle} numberOfLines={2}>
                          {item.productTitle}
                        </Text>
                        <Text style={styles.chatMeta} numberOfLines={1}>
                          {user.role === 'cliente' ? 'Artesano' : 'Cliente'}: {counterpart}
                        </Text>
                        <Text style={styles.chatMeta} numberOfLines={1}>
                          {item.originRegion}
                        </Text>
                      </View>
                    </View>
                    <PointedButton
                      onPress={() => onOpenExistingRoom(item)}
                      backgroundColor={neoAndeanTheme.colors.yellow}
                      style={styles.openChatBtn}
                    >
                      <View style={styles.openChatContent}>
                        <Feather name="message-circle" size={14} color={neoAndeanTheme.colors.purpleDark} />
                        <Text style={styles.openChatText}>Abrir chat</Text>
                      </View>
                    </PointedButton>
                  </View>
                </SteppedContainer>
              </AnimatedEntrance>
            );
          }}
        />
      )}

      {/* Barra de navegación inferior */}
      <BottomNavBar
        activeTab={activeTab}
        onTabChange={(tab) => handleSelectTab(tab as 'catalog' | 'chats')}
      />

      {/* Franja textil al pie */}
      <TextileBand style={styles.footerBand} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: neoAndeanTheme.colors.cream,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: neoAndeanTheme.spacing.lg,
    paddingVertical: neoAndeanTheme.spacing.md,
    gap: neoAndeanTheme.spacing.md,
    backgroundColor: neoAndeanTheme.colors.cream,
  },
  tab: {
    flex: 1,
    paddingVertical: neoAndeanTheme.spacing.md,
    backgroundColor: neoAndeanTheme.colors.creamDark,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: neoAndeanTheme.colors.pink,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: neoAndeanTheme.colors.textSecondary,
  },
  tabTextActive: {
    color: neoAndeanTheme.colors.white,
  },
  sellerSection: {
    paddingHorizontal: neoAndeanTheme.spacing.lg,
    paddingTop: neoAndeanTheme.spacing.md,
  },
  toggleFormBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: neoAndeanTheme.spacing.sm,
    paddingVertical: neoAndeanTheme.spacing.md,
    backgroundColor: neoAndeanTheme.colors.purpleDark,
    borderRadius: 8,
  },
  toggleFormText: {
    fontSize: 15,
    fontWeight: '700',
    color: neoAndeanTheme.colors.yellow,
  },
  formContainer: {
    marginTop: neoAndeanTheme.spacing.md,
    maxHeight: 400,
    backgroundColor: neoAndeanTheme.colors.white,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: neoAndeanTheme.colors.purpleDark,
  },
  formContent: {
    paddingHorizontal: neoAndeanTheme.spacing.lg,
    paddingVertical: neoAndeanTheme.spacing.lg,
    gap: neoAndeanTheme.spacing.md,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: neoAndeanTheme.colors.textPrimary,
  },
  inputContainer: {
    minHeight: 50,
    justifyContent: 'center',
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: neoAndeanTheme.spacing.md,
    flex: 1,
  },
  inputField: {
    flex: 1,
    marginLeft: neoAndeanTheme.spacing.md,
    fontSize: 14,
    color: neoAndeanTheme.colors.textPrimary,
  },
  photoZone: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: neoAndeanTheme.spacing.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: neoAndeanTheme.colors.orange,
    borderRadius: 8,
    gap: neoAndeanTheme.spacing.sm,
  },
  photoZoneText: {
    fontSize: 14,
    fontWeight: '600',
    color: neoAndeanTheme.colors.orange,
  },
  previewContainer: {
    position: 'relative',
    alignItems: 'center',
  },
  previewImage: {
    width: 120,
    height: 90,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: neoAndeanTheme.colors.purpleDark,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    padding: 4,
    backgroundColor: neoAndeanTheme.colors.pink,
    borderRadius: 12,
  },
  formErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: neoAndeanTheme.spacing.sm,
    paddingHorizontal: neoAndeanTheme.spacing.md,
    paddingVertical: neoAndeanTheme.spacing.sm,
    backgroundColor: '#FEE2E2',
    borderLeftWidth: 3,
    borderLeftColor: neoAndeanTheme.colors.pink,
    borderRadius: 4,
  },
  formErrorText: {
    flex: 1,
    fontSize: 12,
    color: neoAndeanTheme.colors.pink,
    fontWeight: '600',
  },
  saveButton: {
    marginTop: neoAndeanTheme.spacing.lg,
  },
  saveButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: neoAndeanTheme.spacing.sm,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: neoAndeanTheme.colors.white,
  },
  catalogList: {
    paddingHorizontal: neoAndeanTheme.spacing.lg,
    paddingBottom: neoAndeanTheme.spacing.xl,
    gap: neoAndeanTheme.spacing.lg,
  },
  catalogSearchSection: {
    gap: neoAndeanTheme.spacing.sm,
  },
  catalogSearchLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: neoAndeanTheme.colors.textPrimary,
  },
  catalogSearchInput: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: neoAndeanTheme.spacing.sm,
    paddingHorizontal: neoAndeanTheme.spacing.md,
    backgroundColor: neoAndeanTheme.colors.white,
    borderWidth: 1.5,
    borderColor: neoAndeanTheme.colors.purpleDark,
    borderRadius: 8,
  },
  catalogSearchField: {
    flex: 1,
    paddingVertical: neoAndeanTheme.spacing.md,
    fontSize: 14,
    color: neoAndeanTheme.colors.textPrimary,
  },
  catalogSearchCount: {
    alignSelf: 'flex-end',
    fontSize: 12,
    color: neoAndeanTheme.colors.textSecondary,
  },
  clearSearchText: {
    fontSize: 13,
    fontWeight: '700',
    color: neoAndeanTheme.colors.pink,
  },
  productWrapper: {
    flex: 1,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    gap: neoAndeanTheme.spacing.md,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: neoAndeanTheme.colors.textPrimary,
  },
  emptySubtext: {
    fontSize: 13,
    color: neoAndeanTheme.colors.textSecondary,
  },
  chatsList: {
    paddingHorizontal: neoAndeanTheme.spacing.lg,
    paddingVertical: neoAndeanTheme.spacing.lg,
    gap: neoAndeanTheme.spacing.lg,
  },
  chatItemWrapper: {
    marginBottom: neoAndeanTheme.spacing.md,
  },
  chatCard: {
    minHeight: 100,
    paddingHorizontal: neoAndeanTheme.spacing.lg,
    paddingVertical: neoAndeanTheme.spacing.lg,
  },
  chatCardContent: {
    flex: 1,
    justifyContent: 'center',
    gap: neoAndeanTheme.spacing.sm,
  },
  chatProductRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: neoAndeanTheme.spacing.md,
  },
  chatProductImage: {
    width: 76,
    height: 76,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: neoAndeanTheme.colors.creamDark,
  },
  chatProductImagePlaceholder: {
    width: 76,
    height: 76,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: neoAndeanTheme.colors.creamDark,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: neoAndeanTheme.colors.creamDark,
  },
  chatTextContent: {
    flex: 1,
    gap: neoAndeanTheme.spacing.xs,
  },
  chatProductTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: neoAndeanTheme.colors.textPrimary,
  },
  chatMeta: {
    fontSize: 13,
    color: neoAndeanTheme.colors.textSecondary,
  },
  openChatBtn: {
    marginTop: neoAndeanTheme.spacing.md,
  },
  openChatContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: neoAndeanTheme.spacing.sm,
  },
  openChatText: {
    fontSize: 14,
    fontWeight: '700',
    color: neoAndeanTheme.colors.purpleDark,
  },
  footerBand: {
    marginHorizontal: 0,
    marginBottom: 0,
  },
});
