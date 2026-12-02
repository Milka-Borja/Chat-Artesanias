import * as FileSystem from 'expo-file-system/legacy';
import { ChatRoom } from '../../domain/entities/ChatRoom';
import { CraftProduct } from '../../domain/entities/CraftProduct';
import { Message, MessageType } from '../../domain/entities/Message';
import { UserRole } from '../../domain/entities/User';
import { ChatRepository, CreateCraftProductParams } from '../../domain/repositories/ChatRepository';
import { supabase } from '../datasources/supabaseClient';
import { mapRowToMessage, mapRowToProduct, mapRowToRoom } from '../mappers/chatMappers';

export class SupabaseChatRepository implements ChatRepository {
  private base64ToUint8Array(base64: string): Uint8Array {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const cleaned = base64.replace(/[^A-Za-z0-9+/=]/g, '');
    const withoutPadding = cleaned.replace(/=+$/, '');
    const outputLength = Math.floor((withoutPadding.length * 3) / 4);
    const bytes = new Uint8Array(outputLength);

    let p = 0;
    for (let i = 0; i < withoutPadding.length; i += 4) {
      const enc1 = chars.indexOf(withoutPadding[i]);
      const enc2 = chars.indexOf(withoutPadding[i + 1]);
      const enc3 = i + 2 < withoutPadding.length ? chars.indexOf(withoutPadding[i + 2]) : 64;
      const enc4 = i + 3 < withoutPadding.length ? chars.indexOf(withoutPadding[i + 3]) : 64;

      const chr1 = (enc1 << 2) | (enc2 >> 4);
      const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
      const chr3 = ((enc3 & 3) << 6) | enc4;

      if (p < outputLength) bytes[p++] = chr1;
      if (enc3 !== 64 && p < outputLength) bytes[p++] = chr2;
      if (enc4 !== 64 && p < outputLength) bytes[p++] = chr3;
    }

    return bytes;
  }

  private async uploadCraftImage(imageUri: string, sellerId: string): Promise<string> {
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    if (!base64 || base64.length === 0) {
      throw new Error('La imagen seleccionada esta vacia.');
    }

    const bytes = this.base64ToUint8Array(base64);
    if (bytes.byteLength === 0) {
      throw new Error('No se pudieron extraer los bytes de la imagen.');
    }

    const cleanUri = imageUri.split('?')[0].toLowerCase();
    const isPng = cleanUri.endsWith('.png');
    const ext = isPng ? 'png' : 'jpg';
    const contentType = isPng ? 'image/png' : 'image/jpeg';
    const filePath = `${sellerId}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('craft-images')
      .upload(filePath, bytes, {
        contentType,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data: publicData } = supabase.storage
      .from('craft-images')
      .getPublicUrl(filePath);

    return publicData.publicUrl;
  }

  async listProducts(): Promise<CraftProduct[]> {
    const { data, error } = await supabase
      .from('craft_products')
      .select(
        'id, seller_id, title, origin_region, material, price_usd, description, image_url'
      )
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    const rows = data ?? [];
    const sellerIds = Array.from(new Set(rows.map((r) => r.seller_id)));

    let sellerMap = new Map<string, string>();
    if (sellerIds.length > 0) {
      const { data: sellers } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', sellerIds);

      sellerMap = new Map((sellers ?? []).map((s) => [s.id, s.full_name]));
    }

    return rows.map((row) =>
      mapRowToProduct({
        ...row,
        seller: { full_name: sellerMap.get(row.seller_id) ?? 'Artesano local' },
      })
    );
  }

  async createProduct(params: CreateCraftProductParams): Promise<CraftProduct> {
    let imageUrl: string | null = null;
    if (params.imageUri) {
      imageUrl = await this.uploadCraftImage(params.imageUri, params.sellerId);
    }

    const { data, error } = await supabase
      .from('craft_products')
      .insert({
        seller_id: params.sellerId,
        title: params.title,
        origin_region: params.originRegion,
        material: params.material,
        price_usd: params.priceUsd,
        description: params.description,
        image_url: imageUrl,
      })
      .select(
        'id, seller_id, title, origin_region, material, price_usd, description, image_url'
      )
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? 'No se pudo publicar la artesania.');
    }

    const { data: sellerProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', params.sellerId)
      .maybeSingle();

    return mapRowToProduct({
      ...data,
      seller: { full_name: sellerProfile?.full_name ?? 'Artesano local' },
    });
  }

  async getOrCreateRoom(params: {
    productId: string;
    clientId: string;
    sellerId: string;
  }): Promise<ChatRoom> {
    const { data: existing, error: fetchError } = await supabase
      .from('chat_rooms')
      .select('id, product_id, client_id, seller_id, created_at')
      .eq('product_id', params.productId)
      .eq('client_id', params.clientId)
      .maybeSingle();

    if (fetchError) {
      throw new Error(fetchError.message);
    }

    const baseRow = existing
      ? existing
      : await (async () => {
          const { data: created, error: createError } = await supabase
            .from('chat_rooms')
            .insert({
              product_id: params.productId,
              client_id: params.clientId,
              seller_id: params.sellerId,
            })
            .select('id, product_id, client_id, seller_id, created_at')
            .single();

          if (createError || !created) {
            throw new Error(createError?.message ?? 'No se pudo abrir la sala de chat.');
          }
          return created;
        })();

    const [productRes, profilesRes] = await Promise.all([
      supabase
        .from('craft_products')
        .select('title, origin_region')
        .eq('id', baseRow.product_id)
        .maybeSingle(),
      supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', [baseRow.client_id, baseRow.seller_id]),
    ]);

    const nameMap = new Map((profilesRes.data ?? []).map((p) => [p.id, p.full_name]));

    return mapRowToRoom({
      ...baseRow,
      product: productRes.data ?? { title: 'Artesania', origin_region: 'Ecuador' },
      client: { full_name: nameMap.get(baseRow.client_id) ?? 'Cliente' },
      seller: { full_name: nameMap.get(baseRow.seller_id) ?? 'Vendedor' },
    });
  }

  async listRoomsForUser(userId: string, role: UserRole): Promise<ChatRoom[]> {
    const filterColumn = role === 'cliente' ? 'client_id' : 'seller_id';

    const { data, error } = await supabase
      .from('chat_rooms')
      .select('id, product_id, client_id, seller_id, created_at')
      .eq(filterColumn, userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    const rooms = data ?? [];
    if (rooms.length === 0) {
      return [];
    }

    const productIds = Array.from(new Set(rooms.map((r) => r.product_id)));
    const userIds = Array.from(
      new Set(rooms.flatMap((r) => [r.client_id, r.seller_id]))
    );

    const [productsRes, profilesRes] = await Promise.all([
      supabase
        .from('craft_products')
        .select('id, title, origin_region')
        .in('id', productIds),
      supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds),
    ]);

    const productMap = new Map(
      (productsRes.data ?? []).map((p) => [
        p.id,
        { title: p.title, origin_region: p.origin_region },
      ])
    );
    const nameMap = new Map((profilesRes.data ?? []).map((p) => [p.id, p.full_name]));

    return rooms.map((row) =>
      mapRowToRoom({
        ...row,
        product: productMap.get(row.product_id) ?? {
          title: 'Artesania',
          origin_region: 'Ecuador',
        },
        client: { full_name: nameMap.get(row.client_id) ?? 'Cliente' },
        seller: { full_name: nameMap.get(row.seller_id) ?? 'Vendedor' },
      })
    );
  }

  async getMessages(roomId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('id, room_id, sender_id, content, message_type, created_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(error.message);
    }
    return (data ?? []).map(mapRowToMessage);
  }

  async sendMessage(params: {
    roomId: string;
    senderId: string;
    content: string;
    messageType?: MessageType;
  }): Promise<Message> {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        room_id: params.roomId,
        sender_id: params.senderId,
        content: params.content,
        message_type: params.messageType ?? 'text',
      })
      .select('id, room_id, sender_id, content, message_type, created_at')
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? 'No se pudo enviar el mensaje.');
    }
    return mapRowToMessage(data);
  }

  async deleteMessage(messageId: string, senderId: string): Promise<void> {
    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', messageId)
      .eq('sender_id', senderId);

    if (error) {
      throw new Error(error.message);
    }
  }

  subscribeToMessages(
    roomId: string,
    onInsert: (message: Message) => void,
    onDelete?: (messageId: string) => void
  ): () => void {
    const channel = supabase
      .channel(`room-messages-${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          const raw = payload.new as {
            id: string;
            room_id: string;
            sender_id: string;
            content: string;
            message_type?: string | null;
            created_at: string;
          };
          onInsert(mapRowToMessage(raw));
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          const oldRow = payload.old as { id?: string };
          if (oldRow?.id && onDelete) {
            onDelete(oldRow.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}