// src/services/message.service.ts
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  import.meta.env.VITE_API_URL ??
  'http://localhost:3000/api';

export type UiMessage = {
  id: string;
  text: string;
  sender: 'local' | 'foreign';
  senderId: string;
  receiverId: string;
  timestamp: Date;
  encrypted: boolean;
};

export type Message = UiMessage;

export type GetMessagesResponse = {
  messages: UiMessage[];
  error?: string;
};

export type SendMessageResponse = {
  success: boolean;
  message?: UiMessage;
  error?: string;
};

// Unifica distintas formas de payload (DB, REST, WS) a UiMessage
type AnyMsg = Record<string, any>;
function normalizeToUiMessage(raw: AnyMsg, currentUserId: number): UiMessage {
  const id =
    String(
      raw.id ??
      raw._id ??
      raw.messageId ??
      (typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : Math.random())
    );

  const text = String(raw.text ?? raw.message ?? raw.content ?? '');

  // Admite varias claves; si tu backend usa otras, añade aquí.
  const senderUserId = Number(
    raw.senderUserId ?? raw.fromId ?? raw.senderId ?? raw.from ?? raw.sender
  );
  const receiverUserId = Number(
    raw.receiverUserId ?? raw.toId ?? raw.receiverId ?? raw.to ?? raw.receiver
  );

  const ts = new Date(raw.timestamp ?? raw.createdAt ?? Date.now());
  const encrypted = Boolean(raw.encrypted ?? false);

  return {
    id,
    text,
    sender: senderUserId === currentUserId ? 'local' : 'foreign',
    senderId: Number.isFinite(senderUserId) ? String(senderUserId) : '',
    receiverId: Number.isFinite(receiverUserId) ? String(receiverUserId) : '',
    timestamp: ts,
    encrypted,
  };
}

export async function getMessages(
  token: string,
  otherUsername: string,
  currentUserId: number
): Promise<GetMessagesResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/messages/${encodeURIComponent(otherUsername)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const body = await res.json();
    if (!res.ok) {
      return { messages: [], error: body?.error || 'Error al obtener los mensajes' };
    }

    const raw: AnyMsg[] = Array.isArray(body?.messages) ? body.messages : [];
    const messages = raw.map((m) => normalizeToUiMessage(m, currentUserId));
    // Opcional: ordenar por timestamp asc para mostrar conversación.
    messages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return { messages };
  } catch (e) {
    console.error('getMessages error:', e);
    return { messages: [], error: 'Error de conexión al obtener los mensajes' };
  }
}

export async function sendMessage(
  token: string,
  receiverUsername: string,
  messageText: string,
  currentUserId: number
): Promise<SendMessageResponse> {
  try {
    const content = messageText?.trim();
    if (!content) {
      return { success: false, error: 'El mensaje no puede estar vacío' };
    }

    const res = await fetch(`${API_BASE_URL}/messages/send`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ to: receiverUsername, message: content }),
    });

    const body = await res.json();
    if (!res.ok) {
      return { success: false, error: body?.error || 'Error al enviar el mensaje' };
    }

    const normalized = normalizeToUiMessage(body?.message ?? {}, currentUserId);
    return { success: true, message: normalized };
  } catch (e) {
    console.error('sendMessage error:', e);
    return { success: false, error: 'Error de conexión al enviar el mensaje' };
  }
}
