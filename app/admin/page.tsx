import { Suspense } from "react";
import { RoleDashboard } from "@/components/role-dashboard";
import { requireRole } from "@/lib/auth";

export default function AdminHome() {
  return (
    <Suspense>
      <AdminHomeContent />
    </Suspense>
  );
}

async function AdminHomeContent() {
  const profile = await requireRole("admin");
  return <RoleDashboard profile={profile} title="Admin area" />;
}
