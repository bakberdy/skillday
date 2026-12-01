import { Suspense } from "react";
import { RoleDashboard } from "@/components/role-dashboard";
import { requireRole } from "@/lib/auth";

export default function StudentHome() {
  return (
    <Suspense>
      <StudentHomeContent />
    </Suspense>
  );
}

async function StudentHomeContent() {
  const profile = await requireRole("student");
  return <RoleDashboard profile={profile} title="Student area" />;
}
