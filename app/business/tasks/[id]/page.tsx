import { notFound } from "next/navigation";
import { InlineActionForm } from "@/components/forms/inline-action-form";
import { ReviewForm } from "@/components/forms/review-form";
import { PageContainer, SectionCard } from "@/components/page-container";
import { PriceBreakdown } from "@/components/price-breakdown";
import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/auth";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/format";
import { computePricing } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validation";
import { acceptApplication, cancelOwnTask } from "../../actions";

export const metadata = { title: "Manage task" };

export default async function BusinessTaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("business");
  const parsed = idSchema.safeParse(await params);
  if (!parsed.success) notFound();

  const supabase = await createClient();
  const { data: task } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", parsed.data.id)
    .eq("business_id", profile.id)
    .maybeSingle();
  if (!task) notFound();

  const [{ data: applications }, { data: delivery }, { data: review }, { data: student }] =
    await Promise.all([
      supabase
        .from("applications")
        .select(
          "*, profiles(full_name, university, skill_category, skill_sample_url, bio, availability, telegram_username)",
        )
        .eq("task_id", task.id)
        .order("created_at", { ascending: true }),
      supabase.from("deliveries").select("*").eq("task_id", task.id).maybeSingle(),
      supabase.from("reviews").select("*").eq("task_id", task.id).maybeSingle(),
      task.assigned_student_id
        ? supabase
            .from("profiles")
            .select("full_name, telegram_username")
            .eq("id", task.assigned_student_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  const pricing = computePricing(task.student_pay_kzt, task.fee_percent);
  const canCancel = task.status !== "reviewed" && task.status !== "cancelled";

  return (
    <PageContainer title={task.title} description={task.skill_category}>
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={task.status} />
        <span className="text-sm text-muted-foreground">
          {task.est_hours} hours - Deadline: {formatDate(task.deadline)}
        </span>
        {task.paid_manually && <StatusBadge status="accepted" label="Paid (manual)" />}
      </div>

      <SectionCard title="Scope">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="font-medium">Deliverable</dt>
            <dd className="whitespace-pre-wrap">{task.deliverable}</dd>
          </div>
          {task.inputs && (
            <div>
              <dt className="font-medium">Inputs provided</dt>
              <dd className="whitespace-pre-wrap">{task.inputs}</dd>
            </div>
          )}
          <div>
            <dt className="font-medium">Review criteria</dt>
            <dd className="whitespace-pre-wrap">{task.review_criteria}</dd>
          </div>
        </dl>
        <PriceBreakdown pricing={pricing} />
        <p className="text-xs text-muted-foreground">
          Payment is arranged manually by the SkillDay team after the task is reviewed.
        </p>
      </SectionCard>

      {task.status === "open" && (
        <SectionCard title={`Applicants (${applications?.length ?? 0})`}>
          {!applications || applications.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No student has applied yet. Approved students see your task in the catalogue.
            </p>
          ) : (
            <ul className="space-y-4">
              {applications.map((application) => (
                <li key={application.id} className="space-y-2 rounded-lg border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">
                      {application.profiles?.full_name ?? "Student"}
                    </p>
                    <StatusBadge
                      status={application.status}
                      label={APPLICATION_STATUS_LABELS[application.status]}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {[application.profiles?.university, application.profiles?.skill_category]
                      .filter(Boolean)
                      .join(" - ")}
                  </p>
                  {application.message && (
                    <p className="whitespace-pre-wrap text-sm">{application.message}</p>
                  )}
                  {application.profiles?.bio && (
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                      {application.profiles.bio}
                    </p>
                  )}
                  {application.profiles?.availability && (
                    <p className="text-sm">Availability: {application.profiles.availability}</p>
                  )}
                  {application.profiles?.skill_sample_url && (
                    <p className="text-sm">
                      Work sample:{" "}
                      <a
                        href={application.profiles.skill_sample_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all underline"
                      >
                        {application.profiles.skill_sample_url}
                      </a>
                    </p>
                  )}
                  {application.status === "pending" && (
                    <InlineActionForm
                      action={acceptApplication}
                      fields={{ application_id: application.id }}
                      label="Accept this student"
                      confirmMessage="Accept this student? All other applicants will be declined and the task will be assigned."
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      )}

      {student && task.status !== "open" && task.status !== "cancelled" && (
        <SectionCard title="Assigned student">
          <p className="text-sm">
            <strong>{student.full_name}</strong>
            {student.telegram_username && ` - Telegram: @${student.telegram_username}`}
          </p>
          {task.status === "assigned" && (
            <p className="text-sm text-muted-foreground">
              Waiting for the student to submit the delivery.
            </p>
          )}
        </SectionCard>
      )}

      {delivery && (
        <SectionCard title="Delivery">
          <p className="text-sm">
            <a
              href={delivery.link}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all underline"
            >
              {delivery.link}
            </a>
          </p>
          {delivery.note && <p className="whitespace-pre-wrap text-sm">{delivery.note}</p>}
          <p className="text-xs text-muted-foreground">
            Submitted {formatDateTime(delivery.submitted_at)}
          </p>
        </SectionCard>
      )}

      {task.status === "delivered" && (
        <SectionCard title="Review the delivery">
          <ReviewForm taskId={task.id} />
        </SectionCard>
      )}

      {review && (
        <SectionCard title="Your review">
          <p className="text-sm">
            Rating: <strong>{review.rating} / 5</strong> - Accepted within scope:{" "}
            <strong>{review.accepted_in_scope ? "Yes" : "No"}</strong>
          </p>
          {review.comment && <p className="whitespace-pre-wrap text-sm">{review.comment}</p>}
          {review.share_permission ? (
            <p className="text-sm">
              Shared publicly:{" "}
              <a href={`/record/${task.id}`} className="underline">
                open the completion record
              </a>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              You did not allow a public completion record.
            </p>
          )}
        </SectionCard>
      )}

      {canCancel && (
        <div>
          <InlineActionForm
            action={cancelOwnTask}
            fields={{ task_id: task.id }}
            label="Cancel this task"
            confirmMessage="Cancel this task? This cannot be undone."
            variant="destructive"
          />
        </div>
      )}
    </PageContainer>
  );
}
