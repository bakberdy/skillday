import Link from "next/link";
import { PageContainer, SectionCard } from "@/components/page-container";
import { requireRole } from "@/lib/auth";
import { STATUS_LABELS, TASK_STATUSES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Admin dashboard" };

function Stat({ label, value, href }: { label: string; value: number; href?: string }) {
  const content = (
    <div className="space-y-1 rounded-xl border bg-card p-4">
      <p className="text-3xl font-semibold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
  return href ? (
    <Link href={href} className="block hover:opacity-80">
      {content}
    </Link>
  ) : (
    content
  );
}

export default async function AdminHome() {
  await requireRole("admin");
  const supabase = await createClient();

  const profiles = () =>
    supabase.from("profiles").select("id", { count: "exact", head: true });
  const tasks = () =>
    supabase.from("tasks").select("id", { count: "exact", head: true });

  const [students, pending, businesses, feedback, ...statusCounts] = await Promise.all([
    profiles().eq("role", "student"),
    profiles().eq("role", "student").eq("approved", false),
    profiles().eq("role", "business"),
    supabase.from("feedback").select("id", { count: "exact", head: true }),
    ...TASK_STATUSES.map((status) => tasks().eq("status", status)),
  ]);

  return (
    <PageContainer title="Admin dashboard" description="Everything happening on SkillDay.">
      <SectionCard title="People">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Students" value={students.count ?? 0} href="/admin/students" />
          <Stat
            label="Pending approvals"
            value={pending.count ?? 0}
            href="/admin/students?filter=pending"
          />
          <Stat label="Businesses" value={businesses.count ?? 0} />
        </div>
      </SectionCard>
      <SectionCard title="Tasks by status">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {TASK_STATUSES.map((status, index) => (
            <Stat
              key={status}
              label={STATUS_LABELS[status]}
              value={statusCounts[index].count ?? 0}
              href={`/admin/tasks?status=${status}`}
            />
          ))}
        </div>
      </SectionCard>
      <SectionCard title="Tester feedback">
        <Stat label="Responses" value={feedback.count ?? 0} href="/admin/feedback" />
      </SectionCard>
    </PageContainer>
  );
}
