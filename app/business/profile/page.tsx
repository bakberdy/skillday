import { BusinessProfileForm } from "@/components/forms/business-profile-form";
import { PageContainer } from "@/components/page-container";
import { requireRole } from "@/lib/auth";

export const metadata = { title: "Business profile" };

export default async function BusinessProfilePage() {
  const profile = await requireRole("business");
  return (
    <PageContainer title="Business profile" narrow>
      <BusinessProfileForm profile={profile} />
    </PageContainer>
  );
}
