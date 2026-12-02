import { ChatRoom } from '../../domain/entities/ChatRoom';
import { CraftProduct } from '../../domain/entities/CraftProduct';
import { Message, MessageType } from '../../domain/entities/Message';
import { User, UserRole } from '../../domain/entities/User';

export function mapProfileToUser(row: {
  id: string;
  email: string;
  full_name: string;
  role: string;
}): User {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: (row.role === 'vendedor' ? 'vendedor' : 'cliente') as UserRole,
  };
}

export function mapRowToProduct(row: {
  id: string;
  seller_id: string;
  title: string;
  origin_region: string;
  material: string;
  price_usd: number | string;
  description: string;
  image_url?: string | null;
  seller?: { full_name?: string } | null;
}): CraftProduct {
  return {
    id: row.id,
    sellerId: row.seller_id,
    sellerName: row.seller?.full_name ?? 'Artesano local',
    title: row.title,
    originRegion: row.origin_region,
    material: row.material,
    priceUsd: Number(row.price_usd),
    description: row.description,
    imageUrl: row.image_url ?? null,
  };
}

export function mapRowToRoom(row: {
  id: string;
  product_id: string;
  client_id: string;
  seller_id: string;
  created_at: string;
  product?: { title?: string; origin_region?: string } | null;
  client?: { full_name?: string } | null;
  seller?: { full_name?: string } | null;
}): ChatRoom {
  return {
    id: row.id,
    productId: row.product_id,
    productTitle: row.product?.title ?? 'Artesanía',
    originRegion: row.product?.origin_region ?? 'Ecuador',
    clientId: row.client_id,
    clientName: row.client?.full_name ?? 'Cliente',
    sellerId: row.seller_id,
    sellerName: row.seller?.full_name ?? 'Vendedor',
    createdAt: row.created_at,
  };
}

export function mapRowToMessage(row: {
  id: string;
  room_id: string;
  sender_id: string;
  content: string;
  message_type?: string | null;
  created_at: string;
}): Message {
  return {
    id: row.id,
    roomId: row.room_id,
    senderId: row.sender_id,
    content: row.content,
    messageType: (row.message_type === 'inquiry' ? 'inquiry' : 'text') as MessageType,
    createdAt: row.created_at,
  };
}