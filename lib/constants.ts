export const SKILL_CATEGORIES = [
  "Website testing",
  "Spreadsheet cleanup",
  "Website content updates",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export function isSkillCategory(value: unknown): value is SkillCategory {
  return (SKILL_CATEGORIES as readonly string[]).includes(String(value));
}

export const TASK_STATUSES = [
  "open",
  "assigned",
  "delivered",
  "reviewed",
  "cancelled",
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export function isTaskStatus(value: unknown): value is TaskStatus {
  return (TASK_STATUSES as readonly string[]).includes(String(value));
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  open: "Open",
  assigned: "Assigned",
  delivered: "Delivered",
  reviewed: "Reviewed",
  cancelled: "Cancelled",
};

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Not selected",
};

export const MIN_HOURS = 2;
export const MAX_HOURS = 8;
