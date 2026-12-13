
import pool from '../../../shared/config/db.js';

export async function findConversationsByCitizen(citizenId) {
  const query = `
    SELECT 
      c.conversation_id,
      c.citizen_id,
      c.provider_id,
      c.admin_id,
      COALESCE(p.organization_name, a.full_name, 'City Support') AS recipient_name,
      CASE 
        WHEN c.provider_id IS NOT NULL THEN 'provider'
        ELSE 'admin'
      END AS recipient_role,
      (
        SELECT m.message_text 
        FROM messages m 
        WHERE m.conversation_id = c.conversation_id 
        ORDER BY m.sent_at DESC 
        LIMIT 1
      ) AS last_message,
      (
        SELECT m.sent_at 
        FROM messages m 
        WHERE m.conversation_id = c.conversation_id 
        ORDER BY m.sent_at DESC 
        LIMIT 1
      ) AS last_message_time,
      (
        SELECT COUNT(*)::INTEGER
        FROM messages m
        WHERE m.conversation_id = c.conversation_id
          AND m.sender_role != 'citizen'
          AND m.read_at IS NULL
      ) AS unread_count
    FROM conversations c
    LEFT JOIN providers p ON c.provider_id = p.provider_id
    LEFT JOIN admins a ON c.admin_id = a.admin_id
    WHERE c.citizen_id = $1
    ORDER BY COALESCE(
      (SELECT m.sent_at FROM messages m WHERE m.conversation_id = c.conversation_id ORDER BY m.sent_at DESC LIMIT 1),
      c.created_at
    ) DESC;
  `;
  const result = await pool.query(query, [citizenId]);
  return result.rows;
}

// Find a single conversation by ID
export async function findConversationById(conversationId) {
  const query = `
    SELECT 
      c.conversation_id,
      c.citizen_id,
      c.provider_id,
      c.admin_id,
      COALESCE(p.organization_name, a.full_name, 'City Support') AS recipient_name,
      CASE 
        WHEN c.provider_id IS NOT NULL THEN 'provider'
        ELSE 'admin'
      END AS recipient_role
    FROM conversations c
    LEFT JOIN providers p ON c.provider_id = p.provider_id
    LEFT JOIN admins a ON c.admin_id = a.admin_id
    WHERE c.conversation_id = $1;
  `;
  const result = await pool.query(query, [conversationId]);
  return result.rows[0] || null;
}

// Get all messages for a specific conversation ordered chronologically
export async function findMessagesByConversation(conversationId) {
  const query = `
    SELECT 
      message_id,
      conversation_id,
      sender_role,
      message_text,
      sent_at,
      read_at
    FROM messages
    WHERE conversation_id = $1
    ORDER BY sent_at ASC;
  `;
  const result = await pool.query(query, [conversationId]);
  return result.rows;
}

// Insert a new message
export async function createMessage({ conversation_id, sender_role, message_text }) {
  const query = `
    INSERT INTO messages (conversation_id, sender_role, message_text, sent_at)
    VALUES ($1, $2, $3, NOW())
    RETURNING message_id, conversation_id, sender_role, message_text, sent_at, read_at;
  `;
  const result = await pool.query(query, [conversation_id, sender_role, message_text]);
  return result.rows[0];
}

// Mark unread messages in a conversation as read
export async function markMessagesAsRead(conversationId, readerRole) {
  const query = `
    UPDATE messages
    SET read_at = NOW()
    WHERE conversation_id = $1
      AND sender_role != $2
      AND read_at IS NULL;
  `;
  await pool.query(query, [conversationId, readerRole]);
}
