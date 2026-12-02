import { ChatRoom } from '../../domain/entities/ChatRoom';
import { CraftProduct } from '../../domain/entities/CraftProduct';
import { Message, MessageType } from '../../domain/entities/Message';
import { UserRole } from '../../domain/entities/User';
import { ChatRepository, CreateCraftProductParams } from '../../domain/repositories/ChatRepository';
import {
  APPWRITE_CONFIG,
  ID,
  Query,
  appwriteClient,
  appwriteStorage,
  appwriteTables,
} from '../datasources/appwriteClient';

export class AppwriteChatRepository implements ChatRepository {
  private async uploadCraftImage(imageUri: string): Promise<string> {
    const fileId = ID.unique();
    const filePayload = {
      uri: imageUri,
      name: `${fileId}.jpg`,
      type: 'image/jpeg',
      size: 0,
    };

    await appwriteStorage.createFile({
      bucketId: APPWRITE_CONFIG.bucketId,
      fileId,
      file: filePayload as never,
    });

    return `${APPWRITE_CONFIG.endpoint}/storage/buckets/${APPWRITE_CONFIG.bucketId}/files/${fileId}/view?project=${APPWRITE_CONFIG.projectId}`;
  }

  private mapRowToProduct(row: Record<string, unknown>): CraftProduct {
    return {
      id: String(row.$id ?? ''),
      sellerId: String(row.seller_id ?? ''),
      sellerName: String(row.seller_name ?? 'Artesano local'),
      title: String(row.title ?? ''),
      originRegion: String(row.origin_region ?? 'Ecuador'),
      material: String(row.material ?? 'Artesanal'),
      priceUsd: Number(row.price_usd ?? 0),
      description: String(row.description ?? ''),
      imageUrl: typeof row.image_url === 'string' && row.image_url ? row.image_url : null,
    };
  }

  private mapRowToRoom(row: Record<string, unknown>): ChatRoom {
    return {
      id: String(row.$id ?? ''),
      productId: String(row.product_id ?? ''),
      productTitle: String(row.product_title ?? 'Artesanía'),
      originRegion: String(row.origin_region ?? 'Ecuador'),
      clientId: String(row.client_id ?? ''),
      clientName: String(row.client_name ?? 'Cliente'),
      sellerId: String(row.seller_id ?? ''),
      sellerName: String(row.seller_name ?? 'Vendedor'),
      createdAt: String(row.$createdAt ?? new Date().toISOString()),
    };
  }

  private mapRowToMessage(row: Record<string, unknown>): Message {
    return {
      id: String(row.$id ?? ''),
      roomId: String(row.room_id ?? ''),
      senderId: String(row.sender_id ?? ''),
      content: String(row.content ?? ''),
      messageType: (row.message_type === 'inquiry' ? 'inquiry' : 'text') as MessageType,
      createdAt: String(row.$createdAt ?? new Date().toISOString()),
    };
  }

  async listProducts(): Promise<CraftProduct[]> {
    const res = await appwriteTables.listRows({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.products,
      queries: [Query.orderDesc('$createdAt')],
    });
    return res.rows.map((r) => this.mapRowToProduct(r as Record<string, unknown>));
  }

  async createProduct(params: CreateCraftProductParams): Promise<CraftProduct> {
    let imageUrl: string | null = null;
    if (params.imageUri) {
      imageUrl = await this.uploadCraftImage(params.imageUri);
    }

    const profilesRes = await appwriteTables.listRows({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.profiles,
      queries: [Query.equal('user_id', params.sellerId), Query.limit(1)],
    });

    const sellerName =
      String((profilesRes.rows[0] as { full_name?: string } | undefined)?.full_name ?? '') ||
      'Artesano local';

    const created = await appwriteTables.createRow({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.products,
      rowId: ID.unique(),
      data: {
        seller_id: params.sellerId,
        seller_name: sellerName,
        title: params.title,
        origin_region: params.originRegion,
        material: params.material,
        price_usd: params.priceUsd,
        description: params.description,
        image_url: imageUrl,
      },
    });

    return this.mapRowToProduct(created as Record<string, unknown>);
  }

  async getOrCreateRoom(params: {
    productId: string;
    clientId: string;
    sellerId: string;
  }): Promise<ChatRoom> {
    const existing = await appwriteTables.listRows({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.rooms,
      queries: [
        Query.equal('product_id', params.productId),
        Query.equal('client_id', params.clientId),
        Query.limit(1),
      ],
    });

    if (existing.rows[0]) {
      return this.mapRowToRoom(existing.rows[0] as Record<string, unknown>);
    }

    const [productRow, usersRes] = await Promise.all([
      appwriteTables.getRow({
        databaseId: APPWRITE_CONFIG.databaseId,
        tableId: APPWRITE_CONFIG.tables.products,
        rowId: params.productId,
      }),
      appwriteTables.listRows({
        databaseId: APPWRITE_CONFIG.databaseId,
        tableId: APPWRITE_CONFIG.tables.profiles,
        queries: [Query.equal('user_id', [params.clientId, params.sellerId])],
      }),
    ]);

    const nameByUserId = new Map<string, string>();
    for (const u of usersRes.rows) {
      const row = u as { user_id?: string; full_name?: string };
      if (row.user_id) {
        nameByUserId.set(row.user_id, row.full_name ?? 'Usuario');
      }
    }

    const prod = productRow as {
      title?: string;
      origin_region?: string;
      seller_name?: string;
    };

    const created = await appwriteTables.createRow({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.rooms,
      rowId: ID.unique(),
      data: {
        product_id: params.productId,
        product_title: prod.title ?? 'Artesanía',
        origin_region: prod.origin_region ?? 'Ecuador',
        client_id: params.clientId,
        client_name: nameByUserId.get(params.clientId) ?? 'Cliente',
        seller_id: params.sellerId,
        seller_name: nameByUserId.get(params.sellerId) ?? prod.seller_name ?? 'Vendedor',
      },
    });

    return this.mapRowToRoom(created as Record<string, unknown>);
  }

  async listRoomsForUser(userId: string, role: UserRole): Promise<ChatRoom[]> {
    const field = role === 'cliente' ? 'client_id' : 'seller_id';
    const res = await appwriteTables.listRows({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.rooms,
      queries: [Query.equal(field, userId), Query.orderDesc('$createdAt')],
    });
    return res.rows.map((r) => this.mapRowToRoom(r as Record<string, unknown>));
  }

  async getMessages(roomId: string): Promise<Message[]> {
    const res = await appwriteTables.listRows({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.messages,
      queries: [Query.equal('room_id', roomId), Query.orderAsc('$createdAt')],
    });
    return res.rows.map((r) => this.mapRowToMessage(r as Record<string, unknown>));
  }

  async sendMessage(params: {
    roomId: string;
    senderId: string;
    content: string;
    messageType?: MessageType;
  }): Promise<Message> {
    const created = await appwriteTables.createRow({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.messages,
      rowId: ID.unique(),
      data: {
        room_id: params.roomId,
        sender_id: params.senderId,
        content: params.content,
        message_type: params.messageType ?? 'text',
      },
    });
    return this.mapRowToMessage(created as Record<string, unknown>);
  }

  async deleteMessage(messageId: string, _senderId: string): Promise<void> {
    await appwriteTables.deleteRow({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.messages,
      rowId: messageId,
    });
  }

  subscribeToMessages(
    roomId: string,
    onInsert: (message: Message) => void,
    onDelete?: (messageId: string) => void
  ): () => void {
    const channel = `databases.${APPWRITE_CONFIG.databaseId}.tables.${APPWRITE_CONFIG.tables.messages}.rows`;

    const unsubscribe = appwriteClient.subscribe(channel, (event) => {
      const payload = (event.payload ?? {}) as Record<string, unknown>;
      const docRoomId = String(payload.room_id ?? '');
      const docId = String(payload.$id ?? '');

      const isDelete = event.events.some((e) => e.endsWith('.delete'));
      const isCreate = event.events.some((e) => e.endsWith('.create'));

      if (isDelete && docId && onDelete) {
        onDelete(docId);
        return;
      }

      if (isCreate && docRoomId === roomId) {
        onInsert(this.mapRowToMessage(payload));
      }
    });

    return () => {
      unsubscribe();
    };
  }
}