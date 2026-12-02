import { useEffect, useState } from 'react';
import { ChatRoom } from '../../domain/entities/ChatRoom';
import { Message, MessageType } from '../../domain/entities/Message';
import { User } from '../../domain/entities/User';
import {
  DeleteOwnMessageUseCase,
  GetMessagesUseCase,
  SendMessageUseCase,
  SubscribeToMessagesUseCase,
} from '../../domain/usecases/chatUseCases';

interface MessageUseCases {
  getMessages: GetMessagesUseCase;
  subscribeMessages: SubscribeToMessagesUseCase;
  sendMessage: SendMessageUseCase;
  deleteMessage: DeleteOwnMessageUseCase;
}

export function useMessages(
  useCases: MessageUseCases,
  user: User | null,
  activeRoom: ChatRoom | null,
  showError: (message: string) => void
) {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!activeRoom) {
      // Preserve the existing reset when leaving a conversation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessages([]);
      return;
    }

    let cancelled = false;
    useCases.getMessages
      .execute(activeRoom.id)
      .then((initial) => {
        if (!cancelled) setMessages(initial);
      })
      .catch((err) => {
        if (!cancelled) {
          showError(
            err instanceof Error ? err.message : 'Error cargando mensajes.'
          );
        }
      });

    const unsubscribe = useCases.subscribeMessages.execute(
      activeRoom.id,
      (incoming) => {
        setMessages((prev) => {
          if (prev.some((m) => m.id === incoming.id)) return prev;
          return [...prev, incoming];
        });
      },
      (deletedId) => {
        setMessages((prev) => prev.filter((m) => m.id !== deletedId));
      }
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [activeRoom, useCases, showError]);

  const sendMessage = async (content: string, type: MessageType = 'text') => {
    if (!user || !activeRoom) return false;
    try {
      const saved = await useCases.sendMessage.execute({
        roomId: activeRoom.id,
        senderId: user.id,
        content,
        messageType: type,
      });
      setMessages((prev) => (prev.some((m) => m.id === saved.id) ? prev : [...prev, saved]));
      return true;
    } catch (err) {
      showError(
        err instanceof Error ? err.message : 'No se pudo enviar el mensaje.'
      );
      return false;
    }
  };

  const deleteMessage = async (message: Message) => {
    if (!user) return;
    try {
      await useCases.deleteMessage.execute(message.id, user.id, message.senderId);
      setMessages((prev) => prev.filter((m) => m.id !== message.id));
    } catch (err) {
      showError(
        err instanceof Error ? err.message : 'No se pudo eliminar el mensaje.'
      );
    }
  };

  return { messages, sendMessage, deleteMessage };
}
