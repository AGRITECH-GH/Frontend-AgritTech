import { User } from "lucide-react";

/** The person's photo, else their initial, else a person icon. */
export default function UserAvatar({ account, className }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold ${className}`}
    >
      {account.avatarUrl ? (
        <img src={account.avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : account.initial ? (
        account.initial
      ) : (
        <User className="h-1/2 w-1/2" />
      )}
    </span>
  );
}
