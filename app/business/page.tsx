import { Suspense } from "react";
import { RoleDashboard } from "@/components/role-dashboard";
import { requireRole } from "@/lib/auth";

export default function BusinessHome() {
  return (
    <Suspense>
      <BusinessHomeContent />
    </Suspense>
  );
}

async function BusinessHomeContent() {
  const profile = await requireRole("business");
  return <RoleDashboard profile={profile} title="Business area" />;
}
