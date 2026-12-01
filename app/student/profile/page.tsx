import { PageContainer } from "@/components/page-container";
import { StudentProfileForm } from "@/components/forms/student-profile-form";
import { requireRole } from "@/lib/auth";

export const metadata = { title: "My profile" };

export default async function StudentProfilePage() {
  const profile = await requireRole("student");
  return (
    <PageContainer
      title="My profile"
      description="The team reviews this before approving you. Businesses see it when you apply."
      narrow
    >
      <StudentProfileForm profile={profile} />
    </PageContainer>
  );
}
