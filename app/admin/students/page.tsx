import Link from "next/link";
import { InlineActionForm } from "@/components/forms/inline-action-form";
import { EmptyState, PageContainer } from "@/components/page-container";
import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { setStudentApproval } from "../actions";

export const metadata = { title: "Students" };

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  await requireRole("admin");
  const { filter } = await searchParams;
  const pendingOnly = filter === "pending";

  const supabase = await createClient();
  let query = supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("created_at", { ascending: false });
  if (pendingOnly) query = query.eq("approved", false);
  const { data: students, error } = await query;

  return (
    <PageContainer
      title="Students"
      description="Approve students after checking their profile and work sample."
      actions={
        <div className="flex gap-2 text-sm">
          <Link
            href="/admin/students"
            className={`rounded-full border px-3 py-1.5 ${!pendingOnly ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
          >
            All
          </Link>
          <Link
            href="/admin/students?filter=pending"
            className={`rounded-full border px-3 py-1.5 ${pendingOnly ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
          >
            Pending
          </Link>
        </div>
      }
    >
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          Could not load students. Please refresh the page.
        </p>
      ) : students.length === 0 ? (
        <EmptyState title={pendingOnly ? "No students are waiting for approval" : "No students yet"} />
      ) : (
        <ul className="space-y-3">
          {students.map((student) => (
            <li key={student.id} className="space-y-2 rounded-xl border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{student.full_name}</p>
                <StatusBadge
                  status={student.approved ? "accepted" : "pending"}
                  label={student.approved ? "Approved" : "Not approved"}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                {[student.university, student.skill_category].filter(Boolean).join(" - ") ||
                  "Profile not completed yet"}{" "}
                - Joined {formatDateTime(student.created_at)}
              </p>
              {student.skill_sample_url ? (
                <p className="text-sm">
                  Work sample:{" "}
                  <a
                    href={student.skill_sample_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all underline"
                  >
                    {student.skill_sample_url}
                  </a>
                </p>
              ) : (
                <p className="text-sm text-amber-900">No work sample link yet.</p>
              )}
              {student.bio && <p className="whitespace-pre-wrap text-sm">{student.bio}</p>}
              {student.availability && (
                <p className="text-sm">Availability: {student.availability}</p>
              )}
              {student.telegram_username && (
                <p className="text-sm">Telegram: @{student.telegram_username}</p>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                {student.approved ? (
                  <InlineActionForm
                    action={setStudentApproval}
                    fields={{ student_id: student.id, approved: "false" }}
                    label="Remove approval"
                    confirmMessage={`Remove approval for ${student.full_name}? They will no longer be able to apply.`}
                    variant="destructive"
                  />
                ) : student.skill_category && student.skill_sample_url ? (
                  <InlineActionForm
                    action={setStudentApproval}
                    fields={{ student_id: student.id, approved: "true" }}
                    label="Approve"
                    confirmMessage={`Approve ${student.full_name}? They will be able to apply to tasks.`}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Waiting for the student to add a skill category and a work sample. You can
                    approve them once the profile is complete.
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  );
}
