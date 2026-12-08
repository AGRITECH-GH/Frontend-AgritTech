import { Package } from "lucide-react";

/** An order item's photo, or a parcel icon when it has none. */
export default function ItemThumbnail({ item, framed = false }) {
  if (!item.image) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f0f4e5] text-primary">
        <Package className="h-4 w-4" />
      </div>
    );
  }
  if (framed) {
    return (
      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-100">
        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
      </div>
    );
  }
  return <img src={item.image} alt={item.name} className="h-10 w-10 shrink-0 rounded-lg object-cover" />;
}
