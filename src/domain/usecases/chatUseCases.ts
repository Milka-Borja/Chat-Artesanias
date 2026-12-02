import { ChatRoom } from '../entities/ChatRoom';
import { CraftProduct } from '../entities/CraftProduct';
import { Message, MessageType } from '../entities/Message';
import { UserRole } from '../entities/User';
import { AuthRepository, SignUpParams } from '../repositories/AuthRepository';
import {
  ChatRoomRepository,
  CreateCraftProductParams,
  MessageRepository,
  ProductRepository,
} from '../repositories/ChatRepository';

export class SignInUseCase {
  constructor(private readonly authRepo: AuthRepository) {}
  execute(email: string, password: string) {
    return this.authRepo.signIn(email.trim(), password);
  }
}

export class SignUpUseCase {
  constructor(private readonly authRepo: AuthRepository) {}
  execute(params: SignUpParams) {
    if (!params.fullName.trim()) {
      throw new Error('Ingresa tu nombre completo.');
    }
    return this.authRepo.signUp({
      ...params,
      email: params.email.trim().toLowerCase(),
      fullName: params.fullName.trim(),
    });
  }
}

export class SignOutUseCase {
  constructor(private readonly authRepo: AuthRepository) {}
  execute() {
    return this.authRepo.signOut();
  }
}

export class GetCurrentUserUseCase {
  constructor(private readonly authRepo: AuthRepository) {}
  execute() {
    return this.authRepo.getCurrentUser();
  }
}

export class ListCraftProductsUseCase {
  constructor(private readonly chatRepo: ProductRepository) {}
  execute(): Promise<CraftProduct[]> {
    return this.chatRepo.listProducts();
  }
}

export class CreateCraftProductUseCase {
  constructor(private readonly chatRepo: ProductRepository) {}
  execute(params: CreateCraftProductParams): Promise<CraftProduct> {
    if (!params.title.trim() || !params.originRegion.trim()) {
      throw new Error('Completa el nombre de la artesanía y su origen.');
    }
    return this.chatRepo.createProduct({
      ...params,
      title: params.title.trim(),
      originRegion: params.originRegion.trim(),
      material: params.material.trim() || 'Artesanal',
      description: params.description.trim() || 'Pieza elaborada a mano en Ecuador.',
    });
  }
}

export class GetOrCreateChatRoomUseCase {
  constructor(private readonly chatRepo: ChatRoomRepository) {}
  execute(params: {
    productId: string;
    clientId: string;
    sellerId: string;
  }): Promise<ChatRoom> {
    return this.chatRepo.getOrCreateRoom(params);
  }
}

export class ListUserChatRoomsUseCase {
  constructor(private readonly chatRepo: ChatRoomRepository) {}
  execute(userId: string, role: UserRole): Promise<ChatRoom[]> {
    return this.chatRepo.listRoomsForUser(userId, role);
  }
}

export class GetMessagesUseCase {
  constructor(private readonly chatRepo: MessageRepository) {}
  execute(roomId: string): Promise<Message[]> {
    return this.chatRepo.getMessages(roomId);
  }
}

export class SendMessageUseCase {
  constructor(private readonly chatRepo: MessageRepository) {}
  execute(params: {
    roomId: string;
    senderId: string;
    content: string;
    messageType?: MessageType;
  }): Promise<Message> {
    const clean = params.content.trim();
    if (!clean) {
      throw new Error('El mensaje no puede estar vacío.');
    }
    return this.chatRepo.sendMessage({
      ...params,
      content: clean,
      messageType: params.messageType ?? 'text',
    });
  }
}

export class DeleteOwnMessageUseCase {
  constructor(private readonly chatRepo: MessageRepository) {}
  execute(messageId: string, currentUserId: string, senderId: string): Promise<void> {
    if (currentUserId !== senderId) {
      throw new Error('Solo puedes eliminar tus propios mensajes.');
    }
    return this.chatRepo.deleteMessage(messageId, currentUserId);
  }
}

export class SubscribeToMessagesUseCase {
  constructor(private readonly chatRepo: MessageRepository) {}
  execute(
    roomId: string,
    onInsert: (message: Message) => void,
    onDelete?: (messageId: string) => void
  ): () => void {
    return this.chatRepo.subscribeToMessages(roomId, onInsert, onDelete);
  }
}