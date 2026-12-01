import Link from "next/link";
import { EmptyState, PageContainer } from "@/components/page-container";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/auth";
import { formatDate, formatKzt } from "@/lib/format";
import { computePricing } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "My tasks" };

export default async function BusinessHome() {
  const profile = await requireRole("business");
  const supabase = await createClient();

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*, applications(id, status)")
    .eq("business_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <PageContainer
      title={profile.business_name ?? profile.full_name}
      description="Your tasks and where each one stands."
      actions={
        <Link href="/business/new" className={buttonVariants()}>
          Post a task
        </Link>
      }
    >
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          Could not load your tasks. Please refresh the page.
        </p>
      ) : tasks.length === 0 ? (
        <EmptyState title="You have not posted a task yet">
          Describe a bounded 2-8 hour task and students can apply.
          <div>
            <Link href="/business/new" className={buttonVariants({ className: "mt-3" })}>
              Post your first task
            </Link>
          </div>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => {
            const pricing = computePricing(task.student_pay_kzt, task.fee_percent);
            const pending = task.applications.filter((a) => a.status === "pending").length;
            return (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4"
              >
                <div className="space-y-1">
                  <p className="font-medium">{task.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {task.skill_category} - {formatKzt(pricing.customerTotalKzt)} total -
                    Deadline: {formatDate(task.deadline)}
                  </p>
                  {task.status === "open" && (
                    <p className="text-sm">
                      {pending} {pending === 1 ? "applicant" : "applicants"} waiting
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={task.status} />
                  <Link
                    href={`/business/tasks/${task.id}`}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Manage
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PageContainer>
  );
}
