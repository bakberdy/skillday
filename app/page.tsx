import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

const STEPS = [
  {
    title: "A business posts a scoped task",
    text: "Using a simple template: deliverable, inputs, review criteria, 2-8 hours and a fixed student pay.",
  },
  {
    title: "Reviewed students apply",
    text: "Only students the SkillDay team has approved can apply, with a work sample on their profile.",
  },
  {
    title: "The business accepts one student",
    text: "The task is assigned and the student delivers a link to the finished work.",
  },
  {
    title: "Review and completion record",
    text: "The business rates the delivery. If they allow it, a shareable record of the task is created.",
  },
];

const FEATURES = [
  {
    title: "Clearly scoped tasks",
    text: "Every task states what will be delivered, what is provided and how it will be judged, so nobody guesses.",
  },
  {
    title: "A reviewed student roster",
    text: "Students are approved by the team before they can apply, based on their profile and work sample.",
  },
  {
    title: "A visible price",
    text: "Student pay, the 10% service fee and the customer total are shown before a business accepts anyone.",
  },
  {
    title: "A documented completion record",
    text: "Students keep a shareable page with the task, the hours and the review, proof of real work.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="border-b bg-muted/40">
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-14 sm:py-20">
          <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Short paid digital tasks for students. Clear scope for small businesses.
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
            SkillDay connects digitally skilled university students in Almaty and Kaskelen
            with small businesses that need a bounded 2-8 hour task, such as website
            testing, spreadsheet cleanup or website content updates.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/auth/signup?role=student"
              className={buttonVariants({ size: "lg" })}
            >
              I&apos;m a student
            </Link>
            <Link
              href="/auth/signup?role=business"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              I need a task done
            </Link>
          </div>
          <p className="text-sm">
            <Link href="/tasks" className="underline">
              Browse open tasks
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-4 px-4 py-12">
        <h2 className="text-2xl font-semibold">The problem</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border p-4">
            <h3 className="font-medium">For students</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Students have real digital skills but few chances to earn from small, short
              jobs, and nothing documented to show for the work they do.
            </p>
          </div>
          <div className="rounded-xl border p-4">
            <h3 className="font-medium">For small businesses</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Owners have small digital chores that never get done. Hiring a freelancer for
              a few hours feels risky: vague scope, unclear price, no one to vouch.
            </p>
          </div>
        </div>
        <p className="text-base">
          <strong>SkillDay</strong> turns each chore into a bounded task with a visible
          price and a reviewed output, and turns each finished task into a record the
          student keeps.
        </p>
      </section>

      <section className="border-y bg-muted/40">
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-12">
          <h2 className="text-2xl font-semibold">How it works</h2>
          <ol className="grid gap-4 sm:grid-cols-2">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-3 rounded-xl border bg-background p-4">
                <span
                  aria-hidden
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-medium">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-6 px-4 py-12">
        <h2 className="text-2xl font-semibold">What you get</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="rounded-xl border p-4">
              <h3 className="font-medium">{feature.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t bg-muted/40">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-10">
          <div>
            <h2 className="text-xl font-semibold">Tried SkillDay?</h2>
            <p className="text-sm text-muted-foreground">
              Tell us what worked and what confused you. It takes one minute.
            </p>
          </div>
          <Link href="/feedback" className={buttonVariants({ variant: "outline", size: "lg" })}>
            Give feedback
          </Link>
        </div>
      </section>
    </main>
  );
}
