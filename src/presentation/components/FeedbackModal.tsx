import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { Feather } from '@expo/vector-icons';
import { neoAndeanTheme } from '../theme/neoAndeanTheme';
import { TextileBand } from './andean/TextileBand';
import { ChakanaIcon } from './geometry/ChakanaIcon';

export interface Feedback {
  type: 'success' | 'error';
  title: string;
  message: string;
}

interface FeedbackModalProps {
  feedback: Feedback | null;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ feedback, onClose }) => (
  <Modal
    visible={feedback !== null}
    transparent
    animationType="fade"
    onRequestClose={onClose}
    statusBarTranslucent
  >
    <View style={styles.overlay}>
      {feedback && (
        <View style={styles.card} accessibilityViewIsModal>
          <TextileBand />
          <TouchableOpacity
            style={styles.close}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Cerrar aviso"
          >
            <Feather name="x" size={22} color={neoAndeanTheme.colors.purpleDark} />
          </TouchableOpacity>
          <ScrollView contentContainerStyle={styles.content} bounces={false}>
            <View style={styles.animationBackground}>
              <LottieView
                key={feedback.type}
                source={feedback.type === 'success'
                  ? require('../../../assets/lottie/success.json')
                  : require('../../../assets/lottie/error.json')}
                autoPlay
                loop={false}
                style={styles.animation}
                webStyle={{ width: 150, height: 150 }}
                onAnimationFailure={(error) => console.error('Error al cargar la animación:', error)}
              />
            </View>
            <Text style={styles.eyebrow}>AYA UMA</Text>
            <Text style={styles.title} accessibilityRole="header">{feedback.title}</Text>
            <Text style={styles.message}>{feedback.message}</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={onClose}
              accessibilityRole="button"
            >
              <ChakanaIcon size={16} color={neoAndeanTheme.colors.yellow} />
              <Text style={styles.buttonText}>Entendido</Text>
            </TouchableOpacity>
          </ScrollView>
          <View style={styles.bottomAccent} />
        </View>
      )}
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(16, 26, 64, 0.72)',
  },
  card: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '90%',
    backgroundColor: neoAndeanTheme.colors.cream,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: neoAndeanTheme.colors.purpleDark,
    overflow: 'hidden',
    elevation: 8,
  },
  close: {
    position: 'absolute',
    right: 12,
    top: 20,
    padding: 8,
    zIndex: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 28,
  },
  animationBackground: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: neoAndeanTheme.colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  animation: { width: 150, height: 150 },
  eyebrow: {
    marginTop: 18,
    color: neoAndeanTheme.colors.pink,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  title: {
    marginTop: 6,
    color: neoAndeanTheme.colors.textPrimary,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    marginTop: 10,
    color: neoAndeanTheme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  button: {
    marginTop: 24,
    paddingHorizontal: 28,
    paddingVertical: 13,
    backgroundColor: neoAndeanTheme.colors.purpleDark,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  buttonText: {
    color: neoAndeanTheme.colors.yellow,
    fontSize: 15,
    fontWeight: '700',
  },
  bottomAccent: { height: 4, backgroundColor: neoAndeanTheme.colors.yellow },
});
