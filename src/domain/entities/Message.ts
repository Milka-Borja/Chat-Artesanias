export type MessageType = 'text' | 'inquiry';

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  messageType: MessageType;
  createdAt: string;
}