import Link from "next/link";
import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/students", label: "Students" },
  { href: "/admin/tasks", label: "Tasks" },
  { href: "/admin/feedback", label: "Feedback" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireRole("admin");
  return (
    <>
      <nav aria-label="Admin" className="border-b bg-muted/40">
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
