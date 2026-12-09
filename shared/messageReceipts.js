// Single shared source of truth for message receipt rules and active-portal delivery sync
// Used across Citizen (5175), Provider (5173), Admin (5174), and Employee (5177) portals.

const DELIVER_ENDPOINT = '/api/receipts/deliver';
const HEARTBEAT_MS = 4000;

/**
 * Compute the 3-state receipt from a message's timestamps:
 *  1. Sent      -> recipient portal/tab not active yet (1 grey check)
 *  2. Delivered -> recipient portal/tab is open and active (2 grey checks)
 *  3. Seen      -> recipient viewed the conversation (2 blue checks)
 */
export function getMessageReceipt(message) {
  if (message?.read_at) {
    return {
      status: 'seen',
      label: 'Seen',
      ticks: 2,
      isSeen: true,
      isDelivered: true,
      colorClass: 'text-blue-600',
    };
  }
  if (message?.delivered_at) {
    return {
      status: 'delivered',
      label: 'Delivered',
      ticks: 2,
      isSeen: false,
      isDelivered: true,
      colorClass: 'text-slate-400',
    };
  }
  return {
    status: 'sent',
    label: 'Sent',
    ticks: 1,
    isSeen: false,
    isDelivered: false,
    colorClass: 'text-slate-400',
  };
}

function formatDayAndTime(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day} at ${time}`;
}

export function formatReceiptTitle(message) {
  if (message?.read_at) return `Seen ${formatDayAndTime(message.read_at)}`;
  if (message?.delivered_at) return `Delivered ${formatDayAndTime(message.delivered_at)}`;
  return 'Sent';
}

/**
 * Starts an active-tab delivery heartbeat for a portal role ('citizen' | 'provider' | 'admin' | 'employee').
 * Marks incoming messages as delivered ONLY when the browser tab is open and visible.
 * Returns a cleanup function.
 */
export function startPortalReceiptSync(role) {
  let stopped = false;

  async function ping() {
    if (stopped || typeof document === 'undefined' || document.visibilityState !== 'visible') return;
    try {
      await fetch(DELIVER_ENDPOINT, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
    } catch {
      // Ignore transient network errors; next heartbeat retries
    }
  }

  const onVisible = () => {
    if (document.visibilityState === 'visible') ping();
  };

  ping();
  const timer = setInterval(ping, HEARTBEAT_MS);
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', ping);

  return () => {
    stopped = true;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', ping);
  };
}
