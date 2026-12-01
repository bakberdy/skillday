export const COLORS = {
  bg: "#0b1220",
  bgSoft: "#111c34",
  text: "#f8fafc",
  muted: "#94a3b8",
  card: "rgba(15, 23, 42, 0.92)",
} as const;

export type RoleId = "visitor" | "student" | "business" | "admin";

export const ROLES: { id: RoleId; label: string; color: string; tagline: string }[] = [
  { id: "visitor", label: "Visitor", color: "#38bdf8", tagline: "Browse tasks, sign up, leave feedback" },
  { id: "student", label: "Student", color: "#34d399", tagline: "Get approved, apply, deliver, get a record" },
  { id: "business", label: "Business owner", color: "#fbbf24", tagline: "Post a task, pick a student, review the work" },
  { id: "admin", label: "Admin", color: "#a78bfa", tagline: "Approve students, mark payments, read feedback" },
];

export const FONT = 'Inter, -apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif';

export const roleOf = (id: string) => ROLES.find((r) => r.id === id) ?? ROLES[0];
