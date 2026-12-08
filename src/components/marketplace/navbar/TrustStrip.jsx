import { Banknote, Handshake, Lock } from "lucide-react";

const POINTS = [
  { Icon: Handshake, label: "Direct from farmers", className: "flex" },
  { Icon: Lock, label: "Secure payments with Paystack", className: "hidden sm:flex" },
  { Icon: Banknote, label: "Cash on delivery available", className: "hidden lg:flex" },
];

export default function TrustStrip() {
  return (
    <div className="hidden bg-[#112b11] py-2 sm:block">
      <ul className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-4 text-xs text-white/70 sm:px-6 lg:px-8">
        {POINTS.map(({ Icon, label, className }) => (
          <li key={label} className={`items-center gap-1.5 ${className}`}>
            <Icon className="h-3.5 w-3.5 text-green-400" aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
