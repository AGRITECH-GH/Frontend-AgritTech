import { Mail } from "lucide-react";

const describeDelivery = (state, action) => {
  const email = action ? `The ${action} email` : "The notification email";

  if (state === true) {
    return {
      toneClass: "border-green-200 bg-green-50 text-green-900",
      title: "Notification delivered",
      description: `${email} was accepted by the email service.`,
    };
  }
  if (state === false) {
    return {
      toneClass: "border-red-200 bg-red-50 text-red-900",
      title: "Notification failed",
      description: `${email} could not be delivered. Use resend after checking your email configuration.`,
    };
  }
  return {
    toneClass: "border-slate-200 bg-slate-50 text-slate-900",
    title: "Notification delivery unknown",
    description: "No email delivery result has been recorded in this session for this submission.",
  };
};

/** Whether the decision email for this farmer reached the email service. */
const EmailDeliveryCard = ({ deliveryState, deliveryAction }) => {
  const { toneClass, title, description } = describeDelivery(deliveryState, deliveryAction);

  return (
    <div className={`rounded-2xl border p-4 ${toneClass}`}>
      <div className="flex items-start gap-3">
        <Mail className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-sm opacity-90">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default EmailDeliveryCard;
