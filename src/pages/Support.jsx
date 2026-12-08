import { Link } from "react-router-dom";
import { LifeBuoy, Mail } from "lucide-react";
import PublicPageLayout, { PublicSection } from "@/components/public/PublicPageLayout";

const SUPPORT_EMAIL = "info@farmbridgeafrica.com";

const HELP_TOPICS = [
  {
    question: "A problem with an order",
    answer: "Find the order in your orders and open a dispute from it. Our team will look into it.",
    link: { to: "/orders", label: "Go to your orders" },
  },
  {
    question: "Forgotten password",
    answer: "Request a reset link by email.",
    link: { to: "/forgot-password", label: "Reset your password" },
  },
  {
    question: "Didn't get the verification email",
    answer: "Check your spam folder. You can ask for a new link from the verification page after signing up, or from your profile once you log in.",
    link: { to: "/login", label: "Log in" },
  },
];

export default function Support() {
  return (
    <PublicPageLayout title="Support" intro="Find a quick answer below, or email us and we'll get back to you.">
      <PublicSection title="Common questions" icon={LifeBuoy}>
        <dl className="space-y-4 text-sm">
          {HELP_TOPICS.map(({ question, answer, link }) => (
            <div key={question}>
              <dt className="font-semibold text-gray-900">{question}</dt>
              <dd className="mt-1 text-gray-700">
                {answer}{" "}
                <Link to={link.to} className="font-semibold text-green-600 hover:underline">
                  {link.label}
                </Link>
              </dd>
            </div>
          ))}
        </dl>
      </PublicSection>

      <PublicSection title="Contact us" icon={Mail}>
        <p className="text-sm text-gray-700">
          Email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-green-600 hover:underline">
            {SUPPORT_EMAIL}
          </a>
          . Include the email address on your account and, for an order, its order number.
        </p>
      </PublicSection>
    </PublicPageLayout>
  );
}
