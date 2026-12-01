import { STATUS_LABELS, isTaskStatus } from "@/lib/constants";

const STYLES: Record<string, string> = {
  open: "bg-blue-100 text-blue-900",
  assigned: "bg-amber-100 text-amber-900",
  delivered: "bg-purple-100 text-purple-900",
  reviewed: "bg-green-100 text-green-900",
  cancelled: "bg-neutral-200 text-neutral-800",
  pending: "bg-amber-100 text-amber-900",
  accepted: "bg-green-100 text-green-900",
  rejected: "bg-neutral-200 text-neutral-800",
};

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const text = label ?? (isTaskStatus(status) ? STATUS_LABELS[status] : status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status] ?? "bg-neutral-100 text-neutral-800"}`}
    >
      {text}
    </span>
  );
}
