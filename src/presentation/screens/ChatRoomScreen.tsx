import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ChatRoom } from '../../domain/entities/ChatRoom';
import { Message, MessageType } from '../../domain/entities/Message';
import { User } from '../../domain/entities/User';
import { ClientQuickPrompts } from '../components/ClientQuickPrompts';
import { neoAndeanTheme } from '../theme/neoAndeanTheme';
import { SteppedContainer } from '../components/geometry/SteppedContainer';
import { ParallelogramChip } from '../components/geometry/ParallelogramChip';
import { DiamondIcon } from '../components/geometry/DiamondIcon';

interface ChatRoomScreenProps {
  currentUser: User;
  room: ChatRoom;
  messages: Message[];
  onBack: () => void;
  onSendMessage: (content: string, type?: MessageType) => Promise<boolean>;
  onDeleteMessage: (message: Message) => Promise<void>;
}

export const ChatRoomScreen: React.FC<ChatRoomScreenProps> = ({
  currentUser,
  room,
  messages,
  onBack,
  onSendMessage,
  onDeleteMessage,
}) => {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<Message>>(null);
  const bubbleAnimations = useRef<{ [key: string]: Animated.Value }>({});

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 120);
    }
  }, [messages.length]);

  const handleSend = async (customText?: string, type: MessageType = 'text') => {
    const payload = customText ?? draft;
    if (!payload.trim() || sending) return;
    setSending(true);
    try {
      const sent = await onSendMessage(payload, type);
      if (sent && !customText) {
        setDraft('');
      }
    } finally {
      setSending(false);
    }
  };

  const getOrCreateAnimation = (messageId: string) => {
    if (!bubbleAnimations.current[messageId]) {
      bubbleAnimations.current[messageId] = new Animated.Value(0);
      Animated.timing(bubbleAnimations.current[messageId], {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
    return bubbleAnimations.current[messageId];
  };

  const counterpartName =
    currentUser.role === 'cliente' ? room.sellerName : room.clientName;

  const quickPrompts = [
    '¿Qué colores disponibles tienes?',
    '¿Cuánto tiempo tarda la entrega?',
    '¿Personalizaciones disponibles?',
    '¿Métodos de pago?',
  ];

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header NEO-ANDINO */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtnContainer}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={20} color={neoAndeanTheme.colors.white} />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.productTitle} numberOfLines={1}>
            {room.productTitle}
          </Text>
          <Text style={styles.headerSubtitle}>
            Chat con {counterpartName}
          </Text>
        </View>

        <View style={styles.onlineIndicator} />
      </View>

      {/* Messages List con fondo textil */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        scrollIndicatorInsets={{ bottom: 110 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconBox}>
              <Feather
                name="message-circle"
                size={48}
                color={neoAndeanTheme.colors.purpleMid}
              />
            </View>
            <Text style={styles.emptyText}>
              Inicia la conversación sobre esta artesanía en tiempo real
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isMine = item.senderId === currentUser.id;
          const anim = getOrCreateAnimation(item.id);

          return (
            <Animated.View
              style={[
                styles.bubbleWrapper,
                {
                  opacity: anim,
                  transform: [
                    {
                      translateY: anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [10, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity
                activeOpacity={0.85}
                onLongPress={() => {
                  if (isMine) {
                    onDeleteMessage(item);
                  }
                }}
                style={[
                  styles.bubble,
                  isMine ? styles.bubbleMine : styles.bubbleTheirs,
                ]}
              >
                {item.messageType === 'inquiry' && (
                  <View style={styles.inquiryTag}>
                    <Text style={styles.inquiryText}>⚡ Consulta rápida</Text>
                  </View>
                )}
                <Text
                  style={[
                    styles.messageText,
                    isMine ? styles.messageTextMine : styles.messageTextTheirs,
                  ]}
                >
                  {item.content}
                </Text>
                <Text
                  style={[
                    styles.timestamp,
                    isMine ? styles.timestampMine : styles.timestampTheirs,
                  ]}
                >
                  {new Date(item.createdAt || Date.now()).toLocaleTimeString(
                    'es-ES',
                    { hour: '2-digit', minute: '2-digit' }
                  )}
                </Text>
                {isMine && (
                  <Text style={styles.deleteHint}>
                    Mantén presionado para eliminar
                  </Text>
                )}
              </TouchableOpacity>
            </Animated.View>
          );
        }}
      />

      {/* Quick Prompts */}
      {currentUser.role === 'cliente' && (
        <View style={styles.quickPromptsBar}>
          <FlatList
            data={quickPrompts}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickPromptsContent}
            keyExtractor={(_, idx) => `prompt-${idx}`}
            renderItem={({ item }) => (
              <ParallelogramChip
                label={item}
                selected={false}
                onPress={() => handleSend(item, 'inquiry')}
                backgroundColor={neoAndeanTheme.colors.yellow}
                textColor={neoAndeanTheme.colors.purpleDark}
              />
            )}
          />
        </View>
      )}

      {/* Input Bar */}
      <View style={styles.inputBar}>
        <SteppedContainer style={styles.inputContainer}>
          <View style={styles.iconBox}>
            <DiamondIcon size={24} backgroundColor={neoAndeanTheme.colors.yellow}>
              <Feather
                name="edit-3"
                size={12}
                color={neoAndeanTheme.colors.purpleDark}
              />
            </DiamondIcon>
          </View>
          <TextInput
            style={styles.textInput}
            placeholder="Escribe un mensaje..."
            placeholderTextColor={neoAndeanTheme.colors.textSecondary}
            value={draft}
            onChangeText={setDraft}
            multiline
            maxLength={500}
            editable={!sending}
          />
        </SteppedContainer>

        <TouchableOpacity
          style={[styles.sendBtnWrapper, sending && styles.sendBtnDisabled]}
          onPress={() => handleSend()}
          disabled={sending}
          activeOpacity={0.7}
        >
          <View style={styles.sendBtn}>
            <Feather
              name={sending ? 'loader' : 'send'}
              size={16}
              color={neoAndeanTheme.colors.white}
            />
          </View>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: neoAndeanTheme.colors.cream,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: neoAndeanTheme.spacing.md,
    paddingHorizontal: neoAndeanTheme.spacing.md,
    paddingVertical: neoAndeanTheme.spacing.md,
    backgroundColor: neoAndeanTheme.colors.purpleDark,
    borderBottomWidth: 2,
    borderBottomColor: neoAndeanTheme.colors.pink,
  },
  backBtnContainer: {
    padding: neoAndeanTheme.spacing.xs,
    borderRadius: neoAndeanTheme.spacing.sm,
  },
  headerContent: {
    flex: 1,
  },
  productTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: neoAndeanTheme.colors.white,
  },
  headerSubtitle: {
    fontSize: 12,
    color: neoAndeanTheme.colors.yellow,
    marginTop: 2,
  },
  onlineIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: neoAndeanTheme.colors.green,
    borderWidth: 2,
    borderColor: neoAndeanTheme.colors.white,
  },

  // Messages
  messagesList: {
    padding: neoAndeanTheme.spacing.lg,
    gap: neoAndeanTheme.spacing.md,
    flexGrow: 1,
    paddingBottom: neoAndeanTheme.spacing.xl,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: neoAndeanTheme.spacing.lg,
    paddingHorizontal: neoAndeanTheme.spacing.lg,
  },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: neoAndeanTheme.colors.creamDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: neoAndeanTheme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  bubbleWrapper: {
    marginVertical: 2,
  },
  bubble: {
    maxWidth: '85%',
    paddingHorizontal: neoAndeanTheme.spacing.md,
    paddingVertical: neoAndeanTheme.spacing.sm,
  },
  bubbleMine: {
    alignSelf: 'flex-end',
    backgroundColor: neoAndeanTheme.colors.purpleMid,
    borderTopLeftRadius: neoAndeanTheme.spacing.sm,
    borderTopRightRadius: neoAndeanTheme.spacing.sm,
    borderBottomLeftRadius: neoAndeanTheme.spacing.sm,
    borderBottomRightRadius: 2,
  },
  bubbleTheirs: {
    alignSelf: 'flex-start',
    backgroundColor: neoAndeanTheme.colors.white,
    borderTopLeftRadius: 2,
    borderTopRightRadius: neoAndeanTheme.spacing.sm,
    borderBottomLeftRadius: neoAndeanTheme.spacing.sm,
    borderBottomRightRadius: neoAndeanTheme.spacing.sm,
    borderWidth: 1.5,
    borderColor: neoAndeanTheme.colors.purpleDark,
  },
  inquiryTag: {
    backgroundColor: neoAndeanTheme.colors.yellow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginBottom: 6,
    alignSelf: 'flex-start',
  },
  inquiryText: {
    fontSize: 11,
    fontWeight: '700',
    color: neoAndeanTheme.colors.purpleDark,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  messageTextMine: {
    color: neoAndeanTheme.colors.white,
  },
  messageTextTheirs: {
    color: neoAndeanTheme.colors.textPrimary,
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.7,
  },
  timestampMine: {
    color: neoAndeanTheme.colors.white,
  },
  timestampTheirs: {
    color: neoAndeanTheme.colors.textSecondary,
  },
  deleteHint: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
    fontStyle: 'italic',
  },

  // Quick Prompts
  quickPromptsBar: {
    backgroundColor: neoAndeanTheme.colors.cream,
    borderTopWidth: 1,
    borderTopColor: neoAndeanTheme.colors.creamDark,
    paddingVertical: neoAndeanTheme.spacing.sm,
  },
  quickPromptsContent: {
    paddingHorizontal: neoAndeanTheme.spacing.md,
    gap: neoAndeanTheme.spacing.sm,
  },

  // Input
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: neoAndeanTheme.spacing.sm,
    padding: neoAndeanTheme.spacing.md,
    backgroundColor: neoAndeanTheme.colors.purpleDark,
    borderTopWidth: 2,
    borderTopColor: neoAndeanTheme.colors.pink,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: neoAndeanTheme.colors.white,
    paddingHorizontal: 0,
    maxHeight: 100,
  },
  iconBox: {
    paddingHorizontal: neoAndeanTheme.spacing.xs,
    paddingVertical: neoAndeanTheme.spacing.xs,
  },
  textInput: {
    flex: 1,
    paddingHorizontal: neoAndeanTheme.spacing.sm,
    paddingVertical: neoAndeanTheme.spacing.xs,
    fontSize: 14,
    color: neoAndeanTheme.colors.textPrimary,
    maxHeight: 100,
  },
  sendBtnWrapper: {
    marginBottom: 1,
  },
  sendBtn: {
    width: 42,
    height: 42,
    backgroundColor: neoAndeanTheme.colors.pink,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ skewX: '-10deg' }],
  },
  sendBtnDisabled: {
    opacity: 0.6,
  },
});
