import Link from "next/link";
import { InlineActionForm } from "@/components/forms/inline-action-form";
import { EmptyState, PageContainer } from "@/components/page-container";
import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/auth";
import { STATUS_LABELS, TASK_STATUSES, isTaskStatus } from "@/lib/constants";
import { formatDate, formatKzt } from "@/lib/format";
import { computePricing } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";
import { adminCancelTask, setPaidManually } from "../actions";

export const metadata = { title: "All tasks" };

export default async function AdminTasksPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole("admin");
  const { status } = await searchParams;
  const activeStatus = isTaskStatus(status) ? status : null;

  const supabase = await createClient();
  let query = supabase
    .from("tasks")
    .select(
      "*, business:profiles!tasks_business_id_fkey(full_name, business_name), student:profiles!tasks_assigned_student_id_fkey(full_name)",
    )
    .order("created_at", { ascending: false });
  if (activeStatus) query = query.eq("status", activeStatus);
  const { data: tasks, error } = await query;

  const filters = [
    { label: "All", href: "/admin/tasks", active: !activeStatus },
    ...TASK_STATUSES.map((value) => ({
      label: STATUS_LABELS[value],
      href: `/admin/tasks?status=${value}`,
      active: activeStatus === value,
    })),
  ];

  return (
    <PageContainer
      title="All tasks"
      description="Mark tasks paid after you have arranged the payment manually."
    >
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2 text-sm">
        {filters.map((filter) => (
          <Link
            key={filter.label}
            href={filter.href}
            aria-current={filter.active ? "page" : undefined}
            className={`rounded-full border px-3 py-1.5 ${filter.active ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          Could not load tasks. Please refresh the page.
        </p>
      ) : tasks.length === 0 ? (
        <EmptyState title="No tasks match this filter" />
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => {
            const pricing = computePricing(task.student_pay_kzt, task.fee_percent);
            return (
              <li key={task.id} className="space-y-2 rounded-xl border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{task.title}</p>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={task.status} />
                    {task.paid_manually && (
                      <StatusBadge status="accepted" label="Paid manually" />
                    )}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {task.skill_category} - {task.est_hours} hours - Deadline:{" "}
                  {formatDate(task.deadline)}
                </p>
                <p className="text-sm">
                  Business:{" "}
                  <strong>{task.business?.business_name ?? task.business?.full_name}</strong>
                  {task.student && (
                    <>
                      {" "}
                      - Student: <strong>{task.student.full_name}</strong>
                    </>
                  )}
                </p>
                <p className="text-sm">
                  Pay {formatKzt(pricing.studentPayKzt)} + fee{" "}
                  {formatKzt(pricing.serviceFeeKzt)} = total{" "}
                  <strong>{formatKzt(pricing.customerTotalKzt)}</strong>
                </p>
                <div className="flex flex-wrap items-start gap-2 pt-1">
                  {task.status === "reviewed" &&
                    (task.paid_manually ? (
                      <InlineActionForm
                        action={setPaidManually}
                        fields={{ task_id: task.id, paid: "false" }}
                        label="Mark as not paid"
                        confirmMessage="Mark this task as not paid?"
                        variant="outline"
                      />
                    ) : (
                      <InlineActionForm
                        action={setPaidManually}
                        fields={{ task_id: task.id, paid: "true" }}
                        label="Mark paid manually"
                        confirmMessage="Confirm that the student has been paid manually for this task?"
                      />
                    ))}
                  {task.status !== "reviewed" && task.status !== "cancelled" && (
                    <InlineActionForm
                      action={adminCancelTask}
                      fields={{ task_id: task.id }}
                      label="Cancel task"
                      confirmMessage="Cancel this task? This cannot be undone."
                      variant="destructive"
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PageContainer>
  );
}
