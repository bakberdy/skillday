import Link from "next/link";
import { PriceBreakdown } from "@/components/price-breakdown";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { computePricing } from "@/lib/pricing";
import type { Tables } from "@/lib/database.types";

export function TaskCard({
  task,
  showStatus = false,
  href,
}: {
  task: Tables<"tasks">;
  showStatus?: boolean;
  href?: string;
}) {
  const pricing = computePricing(task.student_pay_kzt, task.fee_percent);
  return (
    <article className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
          {task.skill_category}
        </span>
        {showStatus && <StatusBadge status={task.status} />}
      </div>
      <h3 className="text-base font-semibold leading-snug">{task.title}</h3>
      <div className="space-y-1 text-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Expected output
        </p>
        <p className="line-clamp-3">{task.deliverable}</p>
      </div>
      <p className="text-sm text-muted-foreground">
        {task.est_hours} hours - Deadline: {formatDate(task.deadline)}
      </p>
      <PriceBreakdown pricing={pricing} />
      <Link
        href={href ?? `/tasks/${task.id}`}
        className={buttonVariants({ variant: "outline", className: "mt-auto" })}
      >
        View task
      </Link>
    </article>
  );
}
