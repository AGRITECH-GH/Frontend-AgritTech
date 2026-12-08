import { transition } from "@/motionConfig";

/** The form card fades up, then its sections follow one after another. */
export const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { ...transition, staggerChildren: 0.07 },
  },
};

export const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition },
};

/** Border colour follows the error state; padding leaves room for icons. */
export const inputClassName = (hasError, padding = "pl-10 pr-4") =>
  [
    `w-full ${padding} py-2.5 rounded-xl border text-sm bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 transition-colors`,
    hasError
      ? "border-red-400 focus:border-red-500"
      : "border-gray-200 focus:border-green-400",
  ].join(" ");
