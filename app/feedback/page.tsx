import { FeedbackForm } from "@/components/forms/feedback-form";
import { PageContainer } from "@/components/page-container";

export const metadata = {
  title: "Tester feedback",
  description: "Tell the SkillDay team what worked and what was confusing.",
};

export default function FeedbackPage() {
  return (
    <PageContainer
      title="Tester feedback"
      description="Takes about one minute. Please answer honestly: confusing parts help us most."
      narrow
    >
      <FeedbackForm />
    </PageContainer>
  );
}
