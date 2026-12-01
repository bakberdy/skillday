import Link from "next/link";
import { EmptyState, PageContainer } from "@/components/page-container";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/auth";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime, formatKzt } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "My applications" };

export default async function StudentApplicationsPage() {
  const profile = await requireRole("student");
  const supabase = await createClient();

  const { data: applications, error } = await supabase
    .from("applications")
    .select("*, tasks(id, title, skill_category, student_pay_kzt, status)")
    .eq("student_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <PageContainer
      title="My applications"
      description="Statuses update as soon as a business decides."
    >
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          Could not load your applications. Please refresh the page.
        </p>
      ) : applications.length === 0 ? (
        <EmptyState title="You have not applied to any task yet">
          {profile.approved ? (
            <Link href="/tasks" className={buttonVariants({ className: "mt-2" })}>
              Browse open tasks
            </Link>
          ) : (
            "You can apply once the team approves your profile."
          )}
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {applications.map((application) => (
            <li
              key={application.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4"
            >
              <div className="space-y-1">
                <p className="font-medium">
                  {application.tasks ? (
                    <Link href={`/tasks/${application.tasks.id}`} className="hover:underline">
                      {application.tasks.title}
                    </Link>
                  ) : (
                    "Task no longer available"
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  {application.tasks &&
                    `${application.tasks.skill_category} - ${formatKzt(application.tasks.student_pay_kzt)} - `}
                  Applied {formatDateTime(application.created_at)}
                </p>
              </div>
              <StatusBadge
                status={application.status}
                label={APPLICATION_STATUS_LABELS[application.status] ?? application.status}
              />
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  );
}
