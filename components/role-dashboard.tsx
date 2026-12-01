import { logout } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/auth";

export function RoleDashboard({
  profile,
  title,
}: {
  profile: Profile;
  title: string;
}) {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-sm">
        Signed in as <strong>{profile.full_name}</strong> (role:{" "}
        <code>{profile.role}</code>
        {profile.role === "student" &&
          `, ${profile.approved ? "approved" : "awaiting admin approval"}`}
        ).
      </p>
      <p className="text-sm text-neutral-600">
        Placeholder page. Features are built in the next steps.
      </p>
      <form action={logout}>
        <Button type="submit" variant="outline">
          Log out
        </Button>
      </form>
    </main>
  );
}
