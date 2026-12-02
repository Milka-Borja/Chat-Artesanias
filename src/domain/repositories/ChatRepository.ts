import { ChatRoom } from '../entities/ChatRoom';
import { CraftProduct } from '../entities/CraftProduct';
import { Message, MessageType } from '../entities/Message';
import { UserRole } from '../entities/User';

export interface CreateCraftProductParams {
  sellerId: string;
  title: string;
  originRegion: string;
  material: string;
  priceUsd: number;
  description: string;
  imageUri?: string | null;
}

export interface ProductRepository {
  listProducts(): Promise<CraftProduct[]>;
  createProduct(params: CreateCraftProductParams): Promise<CraftProduct>;
}

export interface ChatRoomRepository {
  getOrCreateRoom(params: {
    productId: string;
    clientId: string;
    sellerId: string;
  }): Promise<ChatRoom>;
  listRoomsForUser(userId: string, role: UserRole): Promise<ChatRoom[]>;
}

export interface MessageRepository {
  getMessages(roomId: string): Promise<Message[]>;
  sendMessage(params: {
    roomId: string;
    senderId: string;
    content: string;
    messageType?: MessageType;
  }): Promise<Message>;
  deleteMessage(messageId: string, senderId: string): Promise<void>;
  subscribeToMessages(
    roomId: string,
    onInsert: (message: Message) => void,
    onDelete?: (messageId: string) => void
  ): () => void;
}

export interface ChatRepository
  extends ProductRepository, ChatRoomRepository, MessageRepository {}