import { motion } from "framer-motion";
import { Handshake, ShoppingBasket, Sprout } from "lucide-react";
import { itemVariants } from "./signUpStyles";

const ROLE_OPTIONS = [
  { label: "Farmer", value: "FARMER", Icon: Sprout },
  { label: "Agent", value: "AGENT", Icon: Handshake },
  { label: "Buyer", value: "BUYER", Icon: ShoppingBasket },
];

/** "I am a..." — three radio cards for the account type. */
export default function RoleSelector({ value, error, onSelect }) {
  return (
    <motion.div variants={itemVariants} className="mb-5">
      <p id="signup-role-label" className="text-sm text-gray-700 mb-2">I am a...</p>
      <div role="radiogroup" aria-labelledby="signup-role-label" className="grid grid-cols-3 gap-2 sm:gap-3">
        {ROLE_OPTIONS.map(({ label, value: optionValue, Icon }) => {
          const active = value === optionValue;
          return (
            <label
              key={optionValue}
              htmlFor={`role-${optionValue}`}
              className={[
                "cursor-pointer flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-2.5 text-center text-xs font-medium transition-all sm:py-3 sm:text-sm",
                active
                  ? "border-green-500 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50",
              ].join(" ")}
            >
              <input
                id={`role-${optionValue}`}
                name="role"
                type="radio"
                value={optionValue}
                checked={active}
                onChange={() => onSelect(optionValue)}
                className="sr-only"
              />
              <Icon size={20} strokeWidth={1.5} />
              {label}
            </label>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-500 mt-1.5">{error}</p>
      )}
    </motion.div>
  );
}
