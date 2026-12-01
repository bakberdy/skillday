import { TaskForm } from "@/components/forms/task-form";
import { PageContainer } from "@/components/page-container";
import { requireRole } from "@/lib/auth";
import { tomorrowIso } from "@/lib/dates";

export const metadata = { title: "Post a task" };

export default async function NewTaskPage() {
  await requireRole("business");
  const tomorrow = tomorrowIso();

  return (
    <PageContainer
      title="Post a task"
      description="Describe one bounded task that takes 2 to 8 hours. A clear scope gets better applicants."
      narrow
    >
      <TaskForm minDeadline={tomorrow} />
    </PageContainer>
  );
}
