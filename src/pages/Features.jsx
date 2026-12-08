import { Handshake, ShoppingBasket, Sprout } from "lucide-react";
import PublicPageLayout, { PublicCallToAction, PublicSection } from "@/components/public/PublicPageLayout";

const FEATURE_GROUPS = [
  {
    title: "For buyers",
    icon: ShoppingBasket,
    items: [
      "Browse produce by category and see each seller's price, stock and minimum order.",
      "Make an offer on listings the seller has marked as negotiable.",
      "Pay online through Paystack or choose cash on delivery.",
      "Track your orders, message sellers, leave reviews, and open a dispute if an order goes wrong.",
    ],
  },
  {
    title: "For farmers",
    icon: Sprout,
    items: [
      "List produce with photos, price per unit, stock and a minimum order.",
      "Manage your inventory and see your sales in a ledger.",
      "Propose barter trades with other farmers.",
      "Work with a field agent in your region.",
      "Submit your ID and farm documents once; our team reviews them before your account is approved.",
    ],
  },
  {
    title: "For field agents",
    icon: Handshake,
    items: [
      "Register and support the farmers you work with.",
      "Receive requests from farmers who want an agent in your region.",
      "Show your commission rate on your profile so farmers know it up front.",
    ],
  },
];

export default function Features() {
  return (
    <PublicPageLayout
      title="What you can do on FarmBridge"
      intro="FarmBridge connects buyers with farmers across Ghana, with field agents to help farmers sell."
    >
      {FEATURE_GROUPS.map(({ title, icon, items }) => (
        <PublicSection key={title} title={title} icon={icon}>
          <ul className="list-disc space-y-2 pl-5 text-sm text-gray-700">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </PublicSection>
      ))}
      <PublicCallToAction />
    </PublicPageLayout>
  );
}
