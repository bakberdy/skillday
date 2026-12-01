export type Role = "student" | "business" | "admin";

/** Route prefixes that require a specific role. */
export const PROTECTED_PREFIXES: Record<string, Role> = {
  "/student": "student",
  "/business": "business",
  "/admin": "admin",
};

/** Where each role lands after logging in. */
export const ROLE_HOME: Record<Role, string> = {
  student: "/student",
  business: "/business",
  admin: "/admin",
};

export function isRole(value: unknown): value is Role {
  return value === "student" || value === "business" || value === "admin";
}

export function requiredRoleFor(pathname: string): Role | null {
  for (const [prefix, role] of Object.entries(PROTECTED_PREFIXES)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return role;
  }
  return null;
}
