const kztFormatter = new Intl.NumberFormat("en-US");

export function formatKzt(amount: number): string {
  return `${kztFormatter.format(amount)} KZT`;
}

/** Formats an ISO date or timestamp as e.g. "12 Dec 2026". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "No deadline";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No deadline";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Almaty",
  });
}
