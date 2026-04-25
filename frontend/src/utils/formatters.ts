export function formatInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function formatCurrencyLabel(value: string) {
  return value.startsWith('Rs.') ? value : `Rs. ${value}`;
}

export function safeJoin(parts: (string | null | undefined)[], separator = ', ') {
  return parts.filter(Boolean).join(separator);
}
