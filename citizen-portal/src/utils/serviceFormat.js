// Display helpers shared by Browse Services and Service Detail

const AVATAR_COLORS = [
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-teal-100 text-teal-700',
  'bg-green-100 text-green-700',
  'bg-orange-100 text-orange-700',
  'bg-indigo-100 text-indigo-700',
  'bg-pink-100 text-pink-700',
  'bg-cyan-100 text-cyan-700',
];

// "ClearFlow Plumbing" → "CF"
export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
}

// Same provider always gets the same color
export function avatarColor(providerId) {
  return AVATAR_COLORS[Math.abs(Number(providerId) || 0) % AVATAR_COLORS.length];
}

export function formatMoney(price) {
  return Number.isInteger(price) ? `$${price}` : `$${price.toFixed(2)}`;
}

// "$40/visit"
export function formatPrice(service) {
  return `${formatMoney(service.price)}/${service.price_unit}`;
}

// "Daily · 08:00–22:00"
export function formatAvailability(service) {
  return [service.available_days, service.operating_hours].filter(Boolean).join(' · ') || 'Contact provider';
}
