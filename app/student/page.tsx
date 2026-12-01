import Link from "next/link";
import { PageContainer, SectionCard } from "@/components/page-container";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Student overview" };

export default async function StudentHome() {
  const profile = await requireRole("student");
  const supabase = await createClient();

  const [applications, assigned] = await Promise.all([
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("student_id", profile.id),
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("assigned_student_id", profile.id),
  ]);

  const profileComplete = Boolean(profile.skill_category && profile.skill_sample_url);

  return (
    <PageContainer
      title={`Welcome, ${profile.full_name}`}
      description="Your SkillDay student area."
    >
      <SectionCard title="Your status">
        <ol className="space-y-3 text-sm">
          <li className="flex items-start gap-3">
            <span aria-hidden className="mt-0.5">
              {profileComplete ? "[x]" : "[ ]"}
            </span>
            <div>
              <p className="font-medium">1. Complete your profile</p>
              <p className="text-muted-foreground">
                Add your skill category and a work sample link so the team can review you.
              </p>
              {!profileComplete && (
                <Link
                  href="/student/profile"
                  className={buttonVariants({ size: "sm", className: "mt-2" })}
                >
                  Complete profile
                </Link>
              )}
            </div>
          </li>
          <li className="flex items-start gap-3">
            <span aria-hidden className="mt-0.5">
              {profile.approved ? "[x]" : "[ ]"}
            </span>
            <div>
              <p className="font-medium">2. Get approved by the team</p>
              {profile.approved ? (
                <p className="text-green-800">
                  You are approved. You can apply to open tasks.
                </p>
              ) : (
                <p className="text-amber-900">
                  Pending approval. The team reviews every student before they can apply.
                  {profileComplete
                    ? " Your profile is complete, so you are in the review queue."
                    : " Complete your profile to enter the review queue."}
                </p>
              )}
            </div>
          </li>
        </ol>
      </SectionCard>

      <div className="grid gap-4 sm:grid-cols-2">
        <SectionCard title="My applications">
          <p className="text-3xl font-semibold">{applications.count ?? 0}</p>
          <Link href="/student/applications" className={buttonVariants({ variant: "outline" })}>
            View applications
          </Link>
        </SectionCard>
        <SectionCard title="Tasks assigned to me">
          <p className="text-3xl font-semibold">{assigned.count ?? 0}</p>
          <Link href="/student/tasks" className={buttonVariants({ variant: "outline" })}>
            View my tasks
          </Link>
        </SectionCard>
      </div>

      {profile.approved && (
        <Link href="/tasks" className={buttonVariants({ size: "lg" })}>
          Browse open tasks
        </Link>
      )}
    </PageContainer>
  );
}
