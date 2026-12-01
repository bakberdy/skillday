import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-4">
      <h1 className="text-3xl font-semibold">SkillDay</h1>
      <p className="text-neutral-600">
        Short paid digital tasks for students. Clearly scoped work for small
        businesses. The full landing page comes in a later step.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/auth/signup?role=student" className={buttonVariants()}>
          I&apos;m a student
        </Link>
        <Link
          href="/auth/signup?role=business"
          className={buttonVariants({ variant: "outline" })}
        >
          I need a task done
        </Link>
        <Link
          href="/auth/login"
          className={buttonVariants({ variant: "ghost" })}
        >
          Log in
        </Link>
      </div>
    </main>
  );
}
