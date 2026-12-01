import { notFound } from "next/navigation";
import { DeliveryForm } from "@/components/forms/delivery-form";
import { PageContainer, SectionCard } from "@/components/page-container";
import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/auth";
import { formatDate, formatDateTime, formatKzt } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validation";

export const metadata = { title: "My task" };

export default async function StudentTaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireRole("student");
  const parsed = idSchema.safeParse(await params);
  if (!parsed.success) notFound();

  const supabase = await createClient();
  const { data: task } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", parsed.data.id)
    .eq("assigned_student_id", profile.id)
    .maybeSingle();
  if (!task) notFound();

  const [{ data: delivery }, { data: review }] = await Promise.all([
    supabase.from("deliveries").select("*").eq("task_id", task.id).maybeSingle(),
    supabase.from("reviews").select("*").eq("task_id", task.id).maybeSingle(),
  ]);

  return (
    <PageContainer title={task.title} description={task.skill_category}>
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={task.status} />
        <span className="text-sm text-muted-foreground">
          {task.est_hours} hours - {formatKzt(task.student_pay_kzt)} to you - Deadline:{" "}
          {formatDate(task.deadline)}
        </span>
      </div>

      <SectionCard title="What to deliver">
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

      {task.status === "assigned" && (
        <SectionCard title="Submit your delivery">
          <DeliveryForm taskId={task.id} />
        </SectionCard>
      )}

      {delivery && (
        <SectionCard title="Your delivery">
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
          {task.status === "delivered" && (
            <p className="text-sm text-amber-900">Waiting for the business to review it.</p>
          )}
        </SectionCard>
      )}

      {review && (
        <SectionCard title="Review result">
          <p className="text-sm">
            Rating: <strong>{review.rating} / 5</strong> - Accepted within scope:{" "}
            <strong>{review.accepted_in_scope ? "Yes" : "No"}</strong>
          </p>
          {review.comment && <p className="whitespace-pre-wrap text-sm">{review.comment}</p>}
          {review.share_permission && (
            <p className="text-sm">
              The business allowed sharing.{" "}
              <a href={`/record/${task.id}`} className="underline">
                Open your completion record
              </a>
            </p>
          )}
        </SectionCard>
      )}
    </PageContainer>
  );
}
