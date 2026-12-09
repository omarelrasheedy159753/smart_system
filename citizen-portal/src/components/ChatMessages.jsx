import { Check, CheckCheck } from 'lucide-react';

// Delivery & read receipts: ✓ Sent · ✓✓ Delivered · ✓✓ Seen
export function MessageTicks({ message, className = '', showLabel = false }) {
  if (message.read_at) {
    return (
      <span className={`inline-flex items-center gap-1 text-blue-600 ${className}`} aria-label="Seen">
        <CheckCheck size={14} />
        {showLabel && <span>Seen</span>}
      </span>
    );
  }
  if (message.delivered_at) {
    return (
      <span className={`inline-flex items-center gap-1 text-slate-400 ${className}`} aria-label="Delivered">
        <CheckCheck size={14} />
        {showLabel && <span>Delivered</span>}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1 text-slate-400 ${className}`} aria-label="Sent">
      <Check size={14} />
      {showLabel && <span>Sent</span>}
    </span>
  );
}

function dayLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

const time = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

function receiptTitle(m) {
  if (m.read_at) return `Seen ${dayLabel(m.read_at)} at ${time(m.read_at)}`;
  if (m.delivered_at) return `Delivered ${dayLabel(m.delivered_at)} at ${time(m.delivered_at)}`;
  return 'Sent';
}

// messages: [{ message_id, sender_role, message_text, sent_at, delivered_at, read_at }]
// myRole: the sender_role that belongs to the person looking at the screen
export default function ChatMessages({ messages, myRole, otherName, endRef }) {
  return (
    <div className="space-y-3">
      {messages.map((m, index) => {
        const mine = m.sender_role === myRole;
        const day = dayLabel(m.sent_at);
        const showDay = index === 0 || dayLabel(messages[index - 1].sent_at) !== day;
        return (
          <div key={m.message_id}>
            {showDay && (
              <p className="text-center text-[10px] text-slate-400 my-4">{day}</p>
            )}
            <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 border ${
                  mine
                    ? 'bg-emerald-50 border-emerald-100 rounded-tr-sm'
                    : 'bg-white border-slate-200 rounded-tl-sm'
                }`}
              >
                {!mine && otherName && (
                  <p className="text-[11px] font-semibold text-blue-700 mb-0.5">{otherName}</p>
                )}
                <p className="text-sm text-slate-800 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                  {m.message_text}
                </p>
                <div
                  className="flex justify-end items-center gap-2 mt-1.5 text-[10px] text-slate-400"
                  title={mine ? receiptTitle(m) : undefined}
                >
                  <time dateTime={m.sent_at}>{time(m.sent_at)}</time>
                  {mine && <MessageTicks message={m} showLabel />}
                </div>
              </div>
            </div>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
