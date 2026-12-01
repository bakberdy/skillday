import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/forms/apply-form";
import { PageContainer, SectionCard } from "@/components/page-container";
import { PriceBreakdown } from "@/components/price-breakdown";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { todayIso } from "@/lib/dates";
import { formatDate } from "@/lib/format";
import { computePricing } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validation";

export const metadata = { title: "Task details" };

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const parsed = idSchema.safeParse(await params);
  if (!parsed.success) notFound();

  const supabase = await createClient();
  const { data: task } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (!task) notFound();

  const profile = await getCurrentProfile();
  const pricing = computePricing(task.student_pay_kzt, task.fee_percent);

  let existingApplication: { status: string } | null = null;
  if (profile?.role === "student") {
    const { data } = await supabase
      .from("applications")
      .select("status")
      .eq("task_id", task.id)
      .eq("student_id", profile.id)
      .maybeSingle();
    existingApplication = data;
  }

  const deadlinePassed = task.deadline !== null && task.deadline < todayIso();
  const isOpen = task.status === "open" && !deadlinePassed;

  return (
    <PageContainer title={task.title} description={task.skill_category} narrow>
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={task.status} />
        <span className="text-sm text-muted-foreground">
          {task.est_hours} hours - Deadline: {formatDate(task.deadline)}
        </span>
      </div>

      <SectionCard title="Expected output">
        <p className="whitespace-pre-wrap text-sm">{task.deliverable}</p>
      </SectionCard>
      {task.inputs && (
        <SectionCard title="Inputs provided">
          <p className="whitespace-pre-wrap text-sm">{task.inputs}</p>
        </SectionCard>
      )}
      <SectionCard title="How it will be reviewed">
        <p className="whitespace-pre-wrap text-sm">{task.review_criteria}</p>
      </SectionCard>
      <SectionCard title="Price">
        <PriceBreakdown pricing={pricing} />
        <p className="text-xs text-muted-foreground">
          The student receives the student pay. Payment is arranged manually by the
          SkillDay team; there is no online payment or escrow.
        </p>
      </SectionCard>

      <SectionCard title="Apply">
        {!isOpen ? (
          <p className="text-sm text-muted-foreground">
            {deadlinePassed && task.status === "open"
              ? "The deadline for this task has passed, so it no longer accepts applications."
              : "This task is no longer open for applications."}
          </p>
        ) : !profile ? (
          <div className="space-y-3 text-sm">
            <p>Log in as an approved student to apply for this task.</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/auth/login?next=${encodeURIComponent(`/tasks/${task.id}`)}`}
                className={buttonVariants()}
              >
                Log in
              </Link>
              <Link
                href="/auth/signup?role=student"
                className={buttonVariants({ variant: "outline" })}
              >
                Sign up as a student
              </Link>
            </div>
          </div>
        ) : profile.role !== "student" ? (
          <p className="text-sm text-muted-foreground">
            Only approved students can apply to tasks.
          </p>
        ) : existingApplication ? (
          <p className="text-sm">
            You applied to this task. Status:{" "}
            <StatusBadge
              status={existingApplication.status}
              label={APPLICATION_STATUS_LABELS[existingApplication.status]}
            />
          </p>
        ) : !profile.approved ? (
          <div className="space-y-2 text-sm">
            <p className="text-amber-900">
              Your profile is pending approval. You can apply once the team approves it.
            </p>
            <Link href="/student/profile" className={buttonVariants({ variant: "outline" })}>
              Review my profile
            </Link>
          </div>
        ) : (
          <ApplyForm taskId={task.id} />
        )}
      </SectionCard>
    </PageContainer>
  );
}
