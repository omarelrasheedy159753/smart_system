import pool from '../../config/db.js';

const PARTICIPANTS = `FROM employee_chats ch
  JOIN employees e ON e.employee_id = ch.employee_id
  JOIN providers p ON p.provider_id = ch.provider_id`;
const COLUMNS = `ch.chat_id, ch.provider_id, ch.employee_id, ch.created_at,
  e.full_name AS employee_name, e.job_title, e.provider_id AS employee_provider_id,
  p.organization_name AS provider_name,
  (e.account_status = 'active' AND e.removed_at IS NULL) AS can_send`;

// Employees own their conversations across providers; providers see only
// conversations addressed to them, including those started by outside employees.
const SCOPE = `(($2::integer IS NULL AND ch.provider_id = $1) OR ch.employee_id = $2)`;

export async function listProviders() {
  const { rows } = await pool.query(`SELECT provider_id, organization_name
    FROM providers ORDER BY lower(organization_name), provider_id`);
  return rows;
}

export async function listChats({ providerId, employeeId = null, role }) {
  const { rows } = await pool.query(`SELECT ${COLUMNS},
    last_message.body AS last_message, last_message.created_at AS last_message_at,
    last_message.sender_role AS last_sender_role,
    (SELECT COUNT(*)::int FROM employee_chat_messages m
      WHERE m.chat_id = ch.chat_id AND m.sender_role <> $3 AND m.read_at IS NULL) AS unread_count
    ${PARTICIPANTS}
    LEFT JOIN LATERAL (SELECT body, created_at, sender_role FROM employee_chat_messages
      WHERE chat_id = ch.chat_id ORDER BY message_id DESC LIMIT 1) last_message ON TRUE
    WHERE ${SCOPE}
    ORDER BY COALESCE(last_message.created_at, ch.created_at) DESC, ch.chat_id DESC`, [providerId, employeeId, role]);
  return rows;
}

export async function findChat({ providerId, employeeId = null }, chatId) {
  const { rows } = await pool.query(`SELECT ${COLUMNS} ${PARTICIPANTS}
    WHERE ch.chat_id = $3 AND ${SCOPE}`, [providerId, employeeId, chatId]);
  return rows[0] || null;
}

export async function openChat(providerId, employeeId, allowExternal = false) {
  // Provider-initiated chats remain restricted to their own active team.
  // Employees can initiate a chat with any existing provider.
  const { rows } = await pool.query(`INSERT INTO employee_chats(provider_id, employee_id)
    SELECT p.provider_id, e.employee_id FROM employees e
    JOIN providers p ON p.provider_id = $1
    WHERE e.employee_id = $2 AND ($3::boolean OR e.provider_id = p.provider_id)
      AND e.account_status = 'active' AND e.removed_at IS NULL
    ON CONFLICT(provider_id,employee_id) DO UPDATE SET employee_id = EXCLUDED.employee_id
    RETURNING chat_id`, [providerId, employeeId, allowExternal]);
  return rows[0]?.chat_id || null;
}

export async function listMessages(chatId, limit) {
  const { rows } = await pool.query(`SELECT message_id, chat_id, sender_role, body, created_at, delivered_at, read_at
    FROM employee_chat_messages WHERE chat_id = $1 ORDER BY message_id DESC LIMIT $2`, [chatId, limit]);
  return rows.reverse();
}

export async function sendMessage(scope, chatId, body, clientMessageId = null) {
  const { rows } = await pool.query(`INSERT INTO employee_chat_messages(chat_id, sender_role, body, client_message_id)
    SELECT ch.chat_id, $4, $5, $6::uuid ${PARTICIPANTS}
    WHERE ch.chat_id = $3 AND ${SCOPE}
      AND e.account_status = 'active' AND e.removed_at IS NULL
    ON CONFLICT(chat_id, sender_role, client_message_id) DO UPDATE SET body = employee_chat_messages.body
    RETURNING message_id, chat_id, sender_role, body, created_at, delivered_at, read_at`,
  [scope.providerId, scope.employeeId || null, chatId, scope.role, body, clientMessageId]);
  return rows[0] || null;
}

// Mark incoming direct messages as delivered when the recipient's portal tab is open and active
export async function markDelivered(scope) {
  await pool.query(`UPDATE employee_chat_messages m SET delivered_at = NOW()
    FROM employee_chats ch
    WHERE ch.chat_id = m.chat_id AND ${SCOPE}
      AND m.sender_role <> $3 AND m.delivered_at IS NULL`,
  [scope.providerId, scope.employeeId || null, scope.role]);
}

export async function markRead(scope, chatId, messageIds) {
  const { rows } = await pool.query(`UPDATE employee_chat_messages m
    SET read_at = NOW(), delivered_at = COALESCE(m.delivered_at, NOW())
    FROM employee_chats ch
    WHERE ch.chat_id = m.chat_id AND ch.chat_id = $3 AND ${SCOPE}
      AND m.message_id = ANY($4::integer[]) AND m.sender_role <> $5 AND m.read_at IS NULL
    RETURNING m.message_id, m.delivered_at, m.read_at`, [scope.providerId, scope.employeeId || null, chatId, messageIds, scope.role]);
  return rows;
}
