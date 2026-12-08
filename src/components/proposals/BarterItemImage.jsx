import { Package } from "lucide-react";

/** An item's photo, or a plain placeholder without one. */
export default function BarterItemImage({ url, className = "h-14 w-14 rounded-full" }) {
  if (url) return <img src={url} alt="" className={`${className} object-cover`} />;
  return (
    <div className={`${className} flex items-center justify-center bg-white text-muted`} aria-hidden="true">
      <Package className="h-1/2 w-1/2 max-h-10 max-w-10" strokeWidth={1.5} />
    </div>
  );
}
