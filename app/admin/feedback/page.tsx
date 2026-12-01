import { EmptyState, PageContainer, SectionCard } from "@/components/page-container";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Tester feedback" };

function percent(part: number, total: number): string {
  return total === 0 ? "n/a" : `${Math.round((part / total) * 100)}%`;
}

function yesNo(value: boolean | null): string {
  return value === null ? "-" : value ? "Yes" : "No";
}

export default async function AdminFeedbackPage() {
  await requireRole("admin");
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false });

  const scored = (rows ?? []).filter((row) => row.clarity_score !== null);
  const averageClarity =
    scored.length === 0
      ? "n/a"
      : (scored.reduce((sum, row) => sum + (row.clarity_score ?? 0), 0) / scored.length).toFixed(1);
  const useAnswers = (rows ?? []).filter((row) => row.would_use !== null);
  const payAnswers = (rows ?? []).filter((row) => row.would_pay !== null);

  return (
    <PageContainer
      title="Tester feedback"
      description="Real responses from testers, as submitted on /feedback."
      actions={
        <a href="/admin/feedback/export" className={buttonVariants({ variant: "outline" })}>
          Export CSV
        </a>
      }
    >
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          Could not load feedback. Please refresh the page.
        </p>
      ) : (
        <>
          <SectionCard title="Summary">
            <dl className="grid gap-3 sm:grid-cols-4">
              <div>
                <dt className="text-sm text-muted-foreground">Responses</dt>
                <dd className="text-2xl font-semibold">{rows.length}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Average clarity (1-5)</dt>
                <dd className="text-2xl font-semibold">{averageClarity}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Would use again</dt>
                <dd className="text-2xl font-semibold">
                  {percent(useAnswers.filter((row) => row.would_use).length, useAnswers.length)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Would pay</dt>
                <dd className="text-2xl font-semibold">
                  {percent(payAnswers.filter((row) => row.would_pay).length, payAnswers.length)}
                </dd>
              </div>
            </dl>
          </SectionCard>

          {rows.length === 0 ? (
            <EmptyState title="No feedback yet">
              Share the /feedback link with your testers.
            </EmptyState>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-muted/60">
                  <tr>
                    <th scope="col" className="px-3 py-2">When</th>
                    <th scope="col" className="px-3 py-2">Name</th>
                    <th scope="col" className="px-3 py-2">Role</th>
                    <th scope="col" className="px-3 py-2">Clarity</th>
                    <th scope="col" className="px-3 py-2">Use</th>
                    <th scope="col" className="px-3 py-2">Pay</th>
                    <th scope="col" className="px-3 py-2">Confusing</th>
                    <th scope="col" className="px-3 py-2">Suggestions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t align-top">
                      <td className="whitespace-nowrap px-3 py-2">{formatDateTime(row.created_at)}</td>
                      <td className="px-3 py-2">{row.tester_name ?? "-"}</td>
                      <td className="px-3 py-2">{row.tester_role}</td>
                      <td className="px-3 py-2">{row.clarity_score ?? "-"}</td>
                      <td className="px-3 py-2">{yesNo(row.would_use)}</td>
                      <td className="px-3 py-2">{yesNo(row.would_pay)}</td>
                      <td className="max-w-56 whitespace-pre-wrap px-3 py-2">{row.confusing ?? "-"}</td>
                      <td className="max-w-56 whitespace-pre-wrap px-3 py-2">{row.suggestions ?? "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </PageContainer>
  );
}
