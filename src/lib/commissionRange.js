/** The commission agents may charge, in percent. Used until the server's own range arrives. */
export const DEFAULT_COMMISSION_RANGE = { min: 2, max: 10, suggested: 5 };

export const isCommissionRange = (range) =>
  [range?.min, range?.max, range?.suggested].every(Number.isFinite);

/** Why the rate can't be used, or "" when it can. */
export const describeCommissionProblem = (rate, { min, max }) => {
  const text = String(rate ?? "").trim();
  if (!text) return "Enter your commission rate.";
  const number = Number(text);
  return number >= min && number <= max ? "" : `Enter a rate from ${min}% to ${max}%.`;
};
