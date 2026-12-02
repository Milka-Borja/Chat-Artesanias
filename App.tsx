import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Keyboard, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppwriteAuthRepository } from './src/data/repositories/AppwriteAuthRepository';
import { AppwriteChatRepository } from './src/data/repositories/AppwriteChatRepository';
import {
  CreateCraftProductUseCase,
  DeleteOwnMessageUseCase,
  GetCurrentUserUseCase,
  GetMessagesUseCase,
  GetOrCreateChatRoomUseCase,
  ListCraftProductsUseCase,
  ListUserChatRoomsUseCase,
  SendMessageUseCase,
  SignInUseCase,
  SignOutUseCase,
  SignUpUseCase,
  SubscribeToMessagesUseCase,
} from './src/domain/usecases/chatUseCases';
import { AuthScreen } from './src/presentation/screens/AuthScreen';
import { ChatRoomScreen } from './src/presentation/screens/ChatRoomScreen';
import { MarketplaceScreen } from './src/presentation/screens/MarketplaceScreen';
import { Feedback, FeedbackModal } from './src/presentation/components/FeedbackModal';
import { useAuth } from './src/presentation/hooks/useAuth';
import { useMessages } from './src/presentation/hooks/useMessages';
import { useWorkspace } from './src/presentation/hooks/useWorkspace';
import { theme } from './src/presentation/theme/theme';
import { SupabaseAuthRepository } from './src/data/repositories/SupabaseAuthRepository';
import { SupabaseChatRepository } from './src/data/repositories/SupabaseChatRepository';

export default function App() {
  const useCases = useMemo(() => {
    const authRepo = new AppwriteAuthRepository();
    const chatRepo = new AppwriteChatRepository();
    return {
      signIn: new SignInUseCase(authRepo),
      signUp: new SignUpUseCase(authRepo),
      signOut: new SignOutUseCase(authRepo),
      getCurrentUser: new GetCurrentUserUseCase(authRepo),
      listProducts: new ListCraftProductsUseCase(chatRepo),
      createProduct: new CreateCraftProductUseCase(chatRepo),
      getOrCreateRoom: new GetOrCreateChatRoomUseCase(chatRepo),
      listRooms: new ListUserChatRoomsUseCase(chatRepo),
      getMessages: new GetMessagesUseCase(chatRepo),
      sendMessage: new SendMessageUseCase(chatRepo),
      deleteMessage: new DeleteOwnMessageUseCase(chatRepo),
      subscribeMessages: new SubscribeToMessagesUseCase(chatRepo),
    };
  }, []);

  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const showError = useCallback((message: string) => {
    Keyboard.dismiss();
    setFeedback({ type: 'error', title: 'Algo salió mal', message });
  }, []);

  const {
    products, rooms, dataLoading, activeRoom, setActiveRoom,
    loadWorkspace, clearWorkspace, openProductChat, createProduct,
  } = useWorkspace(useCases, showError, setFeedback);
  const { booting, user, authLoading, signIn, signUp, signOut } = useAuth(
    useCases, loadWorkspace, clearWorkspace, showError, setFeedback
  );
  const { messages, sendMessage, deleteMessage } = useMessages(
    useCases, user, activeRoom, showError
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
        {booting ? (
          <View style={styles.bootContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : !user ? (
          <AuthScreen
            loading={authLoading}
            onSignIn={signIn}
            onSignUp={signUp}
          />
        ) : activeRoom ? (
          <ChatRoomScreen
            currentUser={user}
            room={activeRoom}
            messages={messages}
            onBack={() => setActiveRoom(null)}
            onSendMessage={sendMessage}
            onDeleteMessage={deleteMessage}
          />
        ) : (
          <MarketplaceScreen
            user={user}
            products={products}
            rooms={rooms}
            loading={dataLoading}
            onRefresh={async () => { await loadWorkspace(user); }}
            onOpenProductChat={(product) => openProductChat(product, user)}
            onOpenExistingRoom={(room) => setActiveRoom(room)}
            onCreateProduct={(params) => createProduct(params, user)}
            onError={showError}
            onSignOut={signOut}
          />
        )}
        <FeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  bootContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});