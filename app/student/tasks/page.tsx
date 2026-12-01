import Link from "next/link";
import { EmptyState, PageContainer } from "@/components/page-container";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/auth";
import { formatDate, formatKzt } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "My tasks" };

export default async function StudentTasksPage() {
  const profile = await requireRole("student");
  const supabase = await createClient();

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("assigned_student_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <PageContainer
      title="My tasks"
      description="Tasks a business assigned to you. Submit your delivery here."
    >
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          Could not load your tasks. Please refresh the page.
        </p>
      ) : tasks.length === 0 ? (
        <EmptyState title="No task has been assigned to you yet">
          When a business accepts your application, the task appears here.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4"
            >
              <div className="space-y-1">
                <p className="font-medium">{task.title}</p>
                <p className="text-sm text-muted-foreground">
                  {task.skill_category} - {formatKzt(task.student_pay_kzt)} - Deadline:{" "}
                  {formatDate(task.deadline)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={task.status} />
                <Link
                  href={`/student/tasks/${task.id}`}
                  className={buttonVariants({ variant: "outline" })}
                >
                  {task.status === "assigned" ? "Deliver" : "Open"}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  );
}
