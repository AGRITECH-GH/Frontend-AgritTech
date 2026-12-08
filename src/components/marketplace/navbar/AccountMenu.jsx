import { Link } from "react-router-dom";
import { ChevronDown, LogOut, MessageSquare, ShoppingCart, User } from "lucide-react";
import { useDropdownMenu } from "@/hooks/useDropdownMenu";
import { toAccountUser } from "@/lib/navbarUser";

const ITEM_CLASS =
  "flex w-full items-center gap-2 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-[#f5f6f1]";

const LINKS = [
  { to: "/profile", label: "My Account", Icon: User },
  { to: "/orders", label: "My Orders", Icon: ShoppingCart },
  { to: "/messages", label: "Messages", Icon: MessageSquare },
];

export default function AccountMenu({ user, onSignOut }) {
  const { open, ref, toggle, close } = useDropdownMenu();
  const account = toAccountUser(user);

  const signOut = () => {
    close();
    onSignOut();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        className="flex items-center gap-2 rounded-full px-2 py-1 transition-colors hover:bg-white/10"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-green-400 text-sm font-bold text-[#1c3d1c]">
          {account.avatarUrl ? (
            <img src={account.avatarUrl} alt={account.name} className="h-full w-full object-cover" />
          ) : (
            account.initial
          )}
        </div>
        <span className="hidden max-w-[100px] truncate text-sm font-medium text-white md:block">{account.name}</span>
        <ChevronDown className="hidden h-3.5 w-3.5 text-white/70 md:block" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-48 overflow-hidden rounded-xl border border-border/60 bg-white shadow-lg">
          <div className="border-b border-border/40 px-4 py-3">
            <p className="truncate text-sm font-semibold text-foreground">{account.name}</p>
            <p className="truncate text-xs text-muted">{account.email}</p>
          </div>
          {LINKS.map(({ to, label, Icon }) => (
            <Link key={to} to={to} onClick={close} className={ITEM_CLASS}>
              <Icon className="h-4 w-4 text-muted" />
              {label}
            </Link>
          ))}
          <button
            onClick={signOut}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
