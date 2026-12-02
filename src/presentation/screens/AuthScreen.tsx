import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserRole } from '../../domain/entities/User';
import { AyaUmaLogo } from '../components/AyaUmaLogo';
import { AnimatedEntrance } from '../components/AnimatedEntrance';
import { neoAndeanTheme } from '../theme/neoAndeanTheme';
import { PointedButton } from '../components/geometry/PointedButton';
import { TextileBand } from '../components/andean/TextileBand';
import { AndeanScene } from '../components/andean/AndeanScene';
import { ChakanaIcon } from '../components/geometry/ChakanaIcon';
import { OctagonalCard } from '../components/geometry/OctagonalCard';
import { SteppedContainer } from '../components/geometry/SteppedContainer';
import { DiamondIcon } from '../components/geometry/DiamondIcon';

interface AuthScreenProps {
  loading: boolean;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (params: {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
  }) => Promise<void>;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  loading,
  onSignIn,
  onSignUp,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [role, setRole] = useState<UserRole>('cliente');

  const scrollRef = useRef<ScrollView>(null);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const scrollToOffset = (y: number) => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y, animated: true });
    }, 140);
  };

  const handleSubmit = async () => {
    if (mode === 'login') {
      await onSignIn(email, password);
    } else {
      await onSignUp({ email, password, fullName, role });
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 16 : 0}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ESCENA SUPERIOR - AndeanScene */}
        <View style={styles.sceneWrapper}>
          <AndeanScene height={250} showMountains={true} />

          {/* Logo y bloque amarillo detrás - AGRANDADO */}
          <View style={styles.logoContainer}>
            <View style={styles.yellowBlock} />
            <AyaUmaLogo size={180} />
          </View>
        </View>

        {/* HOJA INFERIOR */}
        <View style={styles.sheetContainer}>
          {/* Selector de modo */}
          <View style={styles.modeSwitch}>
            <TouchableOpacity
              style={[styles.modeBtn, mode === 'login' && styles.modeBtnActive]}
              onPress={() => {
                setMode('login');
                setPasswordVisible(false);
              }}
            >
              <Feather
                name="arrow-right"
                size={16}
                color={mode === 'login' ? neoAndeanTheme.colors.white : neoAndeanTheme.colors.textSecondary}
              />
              <Text
                style={[styles.modeBtnText, mode === 'login' && styles.modeBtnTextActive]}
              >
                Entrar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modeBtn, mode === 'register' && styles.modeBtnActive]}
              onPress={() => {
                setMode('register');
                setPasswordVisible(false);
              }}
            >
              <Text
                style={[styles.modeBtnText, mode === 'register' && styles.modeBtnTextActive]}
              >
                Registrarse
              </Text>
              <Feather
                name="arrow-left"
                size={16}
                color={mode === 'register' ? neoAndeanTheme.colors.white : neoAndeanTheme.colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {/* Formulario de Registro */}
          {mode === 'register' && (
            <View>
              <Text style={styles.label}>Nombre completo</Text>
              <SteppedContainer
                style={styles.inputWrapper}
                backgroundColor={neoAndeanTheme.colors.white}
                borderColor={neoAndeanTheme.colors.purpleDark}
                borderWidth={1.5}
              >
                <View style={styles.inputWithIcon}>
                  <DiamondIcon size={32} backgroundColor={neoAndeanTheme.colors.yellow}>
                    <Feather name="user" size={14} color={neoAndeanTheme.colors.textPrimary} />
                  </DiamondIcon>
                  <TextInput
                    style={styles.inputField}
                    placeholder="Ej. Valeria Guamán"
                    placeholderTextColor={neoAndeanTheme.colors.textSecondary}
                    value={fullName}
                    onChangeText={setFullName}
                    onFocus={() => scrollToOffset(140)}
                  />
                </View>
              </SteppedContainer>

              <Text style={styles.label}>Selecciona tu rol</Text>
              <View style={styles.roleRow}>
                <OctagonalCard
                  selected={role === 'cliente'}
                  backgroundColor={role === 'cliente' ? neoAndeanTheme.colors.yellow : neoAndeanTheme.colors.creamDark}
                  borderColor={neoAndeanTheme.colors.pink}
                  onPress={() => setRole('cliente')}
                  style={styles.roleCard}
                >
                  <DiamondIcon size={40} backgroundColor={neoAndeanTheme.colors.pink}>
                    <Feather name="shopping-bag" size={18} color={neoAndeanTheme.colors.white} />
                  </DiamondIcon>
                  <Text style={styles.roleText}>Cliente</Text>
                </OctagonalCard>

                <OctagonalCard
                  selected={role === 'vendedor'}
                  backgroundColor={role === 'vendedor' ? neoAndeanTheme.colors.yellow : neoAndeanTheme.colors.creamDark}
                  borderColor={neoAndeanTheme.colors.pink}
                  onPress={() => setRole('vendedor')}
                  style={styles.roleCard}
                >
                  <DiamondIcon size={40} backgroundColor={neoAndeanTheme.colors.orange}>
                    <Feather name="award" size={18} color={neoAndeanTheme.colors.white} />
                  </DiamondIcon>
                  <Text style={styles.roleText}>Artesano</Text>
                </OctagonalCard>
              </View>
            </View>
          )}

          {/* Email */}
          <Text style={styles.label}>Correo electrónico</Text>
          <SteppedContainer
            style={styles.inputWrapper}
            backgroundColor={neoAndeanTheme.colors.white}
            borderColor={neoAndeanTheme.colors.purpleDark}
            borderWidth={1.5}
          >
            <View style={styles.inputWithIcon}>
              <DiamondIcon size={32} backgroundColor={neoAndeanTheme.colors.green}>
                <Feather name="mail" size={14} color={neoAndeanTheme.colors.white} />
              </DiamondIcon>
              <TextInput
                ref={emailRef}
                style={styles.inputField}
                placeholder="tu@correo.com"
                placeholderTextColor={neoAndeanTheme.colors.textSecondary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                onFocus={() => scrollToOffset(240)}
              />
            </View>
          </SteppedContainer>

          {/* Password */}
          <Text style={styles.label}>Contraseña</Text>
          <SteppedContainer
            style={styles.inputWrapper}
            backgroundColor={neoAndeanTheme.colors.white}
            borderColor={neoAndeanTheme.colors.purpleDark}
            borderWidth={1.5}
          >
            <View style={styles.inputWithIcon}>
              <DiamondIcon size={32} backgroundColor={neoAndeanTheme.colors.orange}>
                <Feather name="lock" size={14} color={neoAndeanTheme.colors.white} />
              </DiamondIcon>
              <TextInput
                ref={passwordRef}
                style={styles.inputField}
                placeholder="••••••••"
                placeholderTextColor={neoAndeanTheme.colors.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!passwordVisible}
                onFocus={() => scrollToOffset(300)}
              />
              <TouchableOpacity
                onPress={() => setPasswordVisible((visible) => !visible)}
                accessibilityRole="button"
                accessibilityLabel={passwordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                style={styles.passwordToggle}
              >
                <Feather
                  name={passwordVisible ? 'eye-off' : 'eye'}
                  size={20}
                  color={neoAndeanTheme.colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </SteppedContainer>

          {/* Botón */}
          <PointedButton
            onPress={handleSubmit}
            disabled={loading}
            backgroundColor={neoAndeanTheme.colors.purpleDark}
            textColor={neoAndeanTheme.colors.yellow}
            style={styles.buttonWrapper}
          >
            {loading ? (
              <ActivityIndicator color={neoAndeanTheme.colors.yellow} />
            ) : (
              <View style={styles.buttonContent}>
                <ChakanaIcon size={16} color={neoAndeanTheme.colors.yellow} />
                <Text style={styles.buttonText}>
                  {mode === 'login' ? 'Entrar a la plataforma' : 'Crear cuenta'}
                </Text>
              </View>
            )}
          </PointedButton>

          {/* Tagline */}
          <Text style={styles.tagline}>Hecho a mano, directo contigo</Text>

          {/* Franja textil */}
          <TextileBand style={styles.footerBand} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    backgroundColor: neoAndeanTheme.colors.cream,
  },
  sceneWrapper: {
    position: 'relative',
    alignItems: 'center',
  },
  logoContainer: {
    position: 'absolute',
    top: 100,
    alignItems: 'center',
  },
  yellowBlock: {
    position: 'absolute',
    width: 20,
    height: 120,
    backgroundColor: neoAndeanTheme.colors.yellow,
    zIndex: -1,
  },
  mainTitle: {
    position: 'absolute',
    bottom: 10,
    fontSize: 28,
    fontWeight: '700',
    color: neoAndeanTheme.colors.white,
  },
  sheetContainer: {
    backgroundColor: neoAndeanTheme.colors.cream,
    marginTop: -30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: neoAndeanTheme.spacing.lg,
    paddingTop: neoAndeanTheme.spacing.xl,
    paddingBottom: neoAndeanTheme.spacing.xl,
    borderTopWidth: 3,
    borderTopColor: neoAndeanTheme.colors.yellow,
  },
  modeSwitch: {
    flexDirection: 'row',
    marginBottom: neoAndeanTheme.spacing.lg,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: neoAndeanTheme.colors.creamDark,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: neoAndeanTheme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: neoAndeanTheme.colors.pink,
  },
  modeBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: neoAndeanTheme.colors.textSecondary,
    marginHorizontal: 4,
  },
  modeBtnTextActive: {
    color: neoAndeanTheme.colors.white,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: neoAndeanTheme.colors.textPrimary,
    marginTop: neoAndeanTheme.spacing.md,
    marginBottom: neoAndeanTheme.spacing.sm,
  },
  inputWrapper: {
    marginBottom: neoAndeanTheme.spacing.md,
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
  passwordToggle: {
    padding: neoAndeanTheme.spacing.sm,
  },
  roleRow: {
    flexDirection: 'row',
    marginBottom: neoAndeanTheme.spacing.lg,
    gap: neoAndeanTheme.spacing.md,
  },
  roleCard: {
    flex: 1,
    alignItems: 'center',
  },
  roleText: {
    fontSize: 13,
    fontWeight: '600',
    color: neoAndeanTheme.colors.textPrimary,
    marginTop: neoAndeanTheme.spacing.sm,
  },
  buttonWrapper: {
    marginVertical: neoAndeanTheme.spacing.lg,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: neoAndeanTheme.spacing.sm,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    color: neoAndeanTheme.colors.yellow,
  },
  tagline: {
    textAlign: 'center',
    fontSize: 12,
    color: neoAndeanTheme.colors.textSecondary,
    marginTop: neoAndeanTheme.spacing.md,
    fontStyle: 'italic',
  },
  footerBand: {
    marginHorizontal: -16,
    marginBottom: 0,
    marginTop: neoAndeanTheme.spacing.lg,
  },
});
