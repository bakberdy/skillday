import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const COLUMNS = [
  "created_at",
  "tester_name",
  "tester_role",
  "clarity_score",
  "would_use",
  "would_pay",
  "confusing",
  "suggestions",
] as const;

/** Quotes a CSV cell and neutralises spreadsheet formula injection. */
function cell(value: string | number | boolean | null): string {
  if (value === null || value === undefined) return "";
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    return new Response("Forbidden", { status: 403 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) return new Response("Could not load feedback", { status: 500 });

  const lines = [
    COLUMNS.join(","),
    ...data.map((row) => COLUMNS.map((column) => cell(row[column])).join(",")),
  ];

  return new Response(`${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="skillday-feedback.csv"',
      "Cache-Control": "no-store",
    },
  });
}
