import Link from "next/link";
import { EmptyState, PageContainer } from "@/components/page-container";
import { TaskCard } from "@/components/task-card";
import { SKILL_CATEGORIES, isSkillCategory } from "@/lib/constants";
import { todayIso } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Open tasks",
  description: "Browse open, clearly scoped digital tasks from small businesses.",
};

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = isSkillCategory(category) ? category : null;

  const supabase = await createClient();
  let query = supabase
    .from("tasks")
    .select("*")
    .eq("status", "open")
    .or(`deadline.is.null,deadline.gte.${todayIso()}`)
    .order("created_at", { ascending: false });
  if (activeCategory) query = query.eq("skill_category", activeCategory);
  const { data: tasks, error } = await query;

  const filters = [
    { label: "All", href: "/tasks", active: !activeCategory },
    ...SKILL_CATEGORIES.map((name) => ({
      label: name,
      href: `/tasks?category=${encodeURIComponent(name)}`,
      active: activeCategory === name,
    })),
  ];

  return (
    <PageContainer
      title="Open tasks"
      description="Each task has a fixed scope, a visible price and a review at the end. Students need team approval before applying."
    >
      <nav aria-label="Filter by skill category" className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Link
            key={filter.label}
            href={filter.href}
            aria-current={filter.active ? "page" : undefined}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              filter.active
                ? "border-primary bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          Could not load tasks. Please refresh the page.
        </p>
      ) : tasks.length === 0 ? (
        <EmptyState
          title={
            activeCategory
              ? `No open ${activeCategory.toLowerCase()} tasks right now`
              : "No open tasks right now"
          }
        >
          Check back soon, or{" "}
          <Link href="/auth/signup?role=business" className="underline">
            post a task
          </Link>{" "}
          if you are a business.
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
