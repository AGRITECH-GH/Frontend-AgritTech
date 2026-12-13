export const LABEL_CLASS = "block text-sm font-medium text-gray-700";

const BORDER = "rounded-lg border bg-white focus-within:ring-1";
const OK = "border-gray-300 focus-within:border-primary focus-within:ring-primary";
const BAD = "border-red-400 focus-within:border-red-500 focus-within:ring-red-500";

/** The box around an input; red when the field has a problem. */
export const boxClass = (invalid) => `${BORDER} ${invalid ? BAD : OK}`;

export const INPUT_CLASS = "w-full rounded-lg bg-transparent px-3 py-2 text-gray-900 focus:outline-none";
