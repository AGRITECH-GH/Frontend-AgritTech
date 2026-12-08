import { transition } from "@/motionConfig";

/** The form fades up, then its sections follow one after another. */
export const formVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { ...transition, staggerChildren: 0.07 },
  },
};

export const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition },
};

/** Border and fill follow the error state; padding leaves room for icons. */
export const loginInputClassName = (hasError, padding) =>
  [
    `w-full ${padding} py-3 rounded-2xl border text-sm bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 transition-colors placeholder:text-gray-400`,
    hasError
      ? "border-red-400 focus:border-red-500 bg-red-50"
      : "border-gray-200 focus:border-green-400",
  ].join(" ");
