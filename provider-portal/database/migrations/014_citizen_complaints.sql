-- 014_citizen_complaints.sql — citizen "Messages" become complaints.
-- Each complaint is sent to one provider OR the city administration and owns one
-- conversation thread (the existing conversations/messages tables).

ALTER TABLE complaints
  ADD COLUMN IF NOT EXISTS subject VARCHAR(200),
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMPTZ;

ALTER TABLE complaints ALTER COLUMN resolution_status SET DEFAULT 'open';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'complaints_status_check') THEN
    ALTER TABLE complaints ADD CONSTRAINT complaints_status_check
      CHECK (resolution_status IN ('open', 'in_review', 'resolved'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'complaints_one_recipient') THEN
    ALTER TABLE complaints ADD CONSTRAINT complaints_one_recipient
      CHECK ((provider_id IS NULL) <> (admin_id IS NULL));
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS complaints_conversation_unique ON complaints (conversation_id) WHERE conversation_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS complaints_provider_idx ON complaints (provider_id, created_at DESC);
CREATE INDEX IF NOT EXISTS complaints_citizen_idx ON complaints (citizen_id, created_at DESC);

-- Keep earlier citizen conversations: every thread the citizen wrote in becomes a complaint
INSERT INTO complaints (citizen_id, provider_id, admin_id, conversation_id, complaint_type, subject, description, resolution_status, created_at, updated_at)
SELECT c.citizen_id, c.provider_id, CASE WHEN c.provider_id IS NULL THEN c.admin_id END, c.conversation_id,
       'Other', LEFT(first_msg.message_text, 80), first_msg.message_text, 'open', c.created_at, NOW()
FROM conversations c
CROSS JOIN LATERAL (
  SELECT m.message_text FROM messages m
  WHERE m.conversation_id = c.conversation_id AND m.sender_role = 'citizen'
  ORDER BY m.sent_at LIMIT 1
) first_msg
WHERE (c.provider_id IS NOT NULL OR c.admin_id IS NOT NULL)
  AND NOT EXISTS (SELECT 1 FROM complaints x WHERE x.conversation_id = c.conversation_id);
