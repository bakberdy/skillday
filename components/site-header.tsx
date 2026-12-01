import Link from "next/link";
import { logout } from "@/app/auth/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/roles";

export async function SiteHeader() {
  const profile = await getCurrentProfile();

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="text-lg font-semibold">
          SkillDay
        </Link>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-1 text-sm">
          <Link href="/tasks" className={buttonVariants({ variant: "ghost" })}>
            Tasks
          </Link>
          <Link href="/feedback" className={buttonVariants({ variant: "ghost" })}>
            Feedback
          </Link>
          {profile ? (
            <>
              <Link
                href={ROLE_HOME[profile.role]}
                className={buttonVariants({ variant: "ghost" })}
              >
                My area
              </Link>
              <form action={logout}>
                <Button type="submit" variant="outline">
                  Log out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/auth/login" className={buttonVariants({ variant: "ghost" })}>
                Log in
              </Link>
              <Link href="/auth/signup" className={buttonVariants()}>
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
