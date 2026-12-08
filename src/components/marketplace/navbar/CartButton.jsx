import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { formatCartCount } from "@/lib/navbarUser";

export default function CartButton({ count }) {
  return (
    <Link
      to="/cart"
      className="relative flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
      aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
    >
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />
      {count > 0 && (
        <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-green-400 px-0.5 text-[10px] font-bold text-[#1c3d1c]">
          {formatCartCount(count)}
        </span>
      )}
    </Link>
  );
}
