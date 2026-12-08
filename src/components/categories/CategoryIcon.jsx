import { useState } from "react";
import { getCategoryIcon } from "@/lib/categories";

/**
 * A category's icon, or nothing when it has none or the image won't load
 * (a broken image would look worse than no icon). Decorative: the name
 * always sits beside it.
 */
export default function CategoryIcon({ category, className = "h-5 w-5" }) {
  const src = getCategoryIcon(category);
  const [failedSrc, setFailedSrc] = useState("");
  if (!src || failedSrc === src) return null;
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
