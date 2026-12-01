import Link from "next/link";
import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth";

const LINKS = [
  { href: "/student", label: "Overview" },
  { href: "/student/profile", label: "Profile" },
  { href: "/student/applications", label: "My applications" },
  { href: "/student/tasks", label: "My tasks" },
  { href: "/tasks", label: "Browse tasks" },
];

export default async function StudentLayout({ children }: { children: ReactNode }) {
  await requireRole("student");
  return (
    <>
      <nav
        aria-label="Student"
        className="border-b bg-muted/40"
      >
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 py-2 text-sm">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-lg px-3 py-1.5 hover:bg-muted"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
      {children}
    </>
  );
}
