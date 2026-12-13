-- 015_message_receipts.sql — WhatsApp-style receipts for complaint messages.
--   sent      = row exists
--   delivered = delivered_at set when the other side's app loads its inbox
--   seen      = read_at set when the other side opens the conversation
ALTER TABLE messages ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;

UPDATE messages SET delivered_at = read_at WHERE delivered_at IS NULL AND read_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS messages_conversation_sent_idx ON messages (conversation_id, sent_at);
