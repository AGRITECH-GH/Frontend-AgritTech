import { CreditCard, Handshake, Sprout } from "lucide-react";
import PublicPageLayout, { PublicCallToAction, PublicSection } from "@/components/public/PublicPageLayout";

export default function Pricing() {
  return (
    <PublicPageLayout
      title="Pricing"
      intro="Joining FarmBridge is free for buyers, farmers and field agents."
    >
      <PublicSection title="Signing up and listing" icon={Sprout}>
        <p className="text-sm text-gray-700">
          There is no fee to create an account, list produce or receive orders.
        </p>
      </PublicSection>

      <PublicSection title="Buying" icon={CreditCard}>
        <p className="text-sm text-gray-700">
          An order costs the seller&apos;s listed price times the quantity you
          order. FarmBridge adds no service fee on top. Pay online through
          Paystack, or choose cash on delivery.
        </p>
      </PublicSection>

      <PublicSection title="Field agents" icon={Handshake}>
        <p className="text-sm text-gray-700">
          Each field agent sets their own commission rate, within limits
          FarmBridge sets. You see it on their
          profile before you ask them to work with you.
        </p>
      </PublicSection>

      <PublicCallToAction />
    </PublicPageLayout>
  );
}
