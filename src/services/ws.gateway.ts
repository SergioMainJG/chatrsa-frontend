// src/services/ws.gateway.ts
import { type UiMessage } from './message.service';

// Copia el mismo normalizador o impórtalo si lo hiciste exportable
function normalizeFromWs(raw: any, currentUserId: number): UiMessage {
  const mapped = {
    id: raw.messageId,
    content: raw.content,
    from: raw.from,
    to: raw.to,
    timestamp: raw.timestamp,
  };
  // Reusa tu normalizador de message.service.ts si lo exportas
  // return normalizeToUiMessage(mapped, currentUserId);

  // o convierte aquí de forma simple:
  const senderUserId = Number(mapped.from);
  const receiverUserId = Number(mapped.to);
  return {
    id: String(mapped.id ?? Math.random()),
    text: String(mapped.content ?? ''),
    sender: senderUserId === currentUserId ? 'local' : 'foreign',
    senderId: String(senderUserId ?? ''),
    receiverId: String(receiverUserId ?? ''),
    timestamp: new Date(mapped.timestamp ?? Date.now()),
    encrypted: false,
  };
}
