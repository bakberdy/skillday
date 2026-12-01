import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { idSchema } from "@/lib/validation";

type Props = { params: Promise<{ taskId: string }> };

async function loadRecord(rawId: string) {
  const parsed = idSchema.safeParse({ id: rawId });
  if (!parsed.success) return null;

  const supabase = await createClient();
  // The database function only returns a row for reviewed tasks whose
  // business gave share permission, so everything else is a 404.
  const { data } = await supabase.rpc("get_completion_record", {
    p_task_id: parsed.data.id,
  });
  return data?.[0] ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { taskId } = await params;
  const record = await loadRecord(taskId);
  return {
    title: record ? `Completion record: ${record.title}` : "Completion record",
    robots: { index: false },
  };
}

export default async function RecordPage({ params }: Props) {
  const { taskId } = await params;
  const record = await loadRecord(taskId);
  if (!record) notFound();

  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          SkillDay completion record
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">{record.title}</h1>
      </div>

      <dl className="grid gap-4 rounded-xl border bg-card p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Student</dt>
          <dd className="font-medium">{record.student_name}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Skill</dt>
          <dd className="font-medium">{record.skill_category}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Estimated hours</dt>
          <dd className="font-medium">{record.est_hours}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Accepted within scope</dt>
          <dd className="font-medium">{record.accepted_in_scope ? "Yes" : "No"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Business rating</dt>
          <dd className="font-medium">{record.rating} / 5</dd>
        </div>
      </dl>

      <section className="space-y-1 rounded-xl border bg-card p-4">
        <h2 className="text-base font-semibold">Deliverable</h2>
        <p className="whitespace-pre-wrap text-sm">{record.deliverable}</p>
      </section>

      {record.comment && (
        <section className="space-y-1 rounded-xl border bg-card p-4">
          <h2 className="text-base font-semibold">Business comment</h2>
          <p className="whitespace-pre-wrap text-sm">{record.comment}</p>
        </section>
      )}

      <p className="text-xs text-muted-foreground">
        This record is shown because the business that reviewed the task allowed it to be
        shared.
      </p>
    </main>
  );
}
