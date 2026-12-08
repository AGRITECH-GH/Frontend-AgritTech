import { getInitial } from "@/lib/messages";

const SIZES = {
  md: { className: "h-10 w-10", pixels: 40 },
  sm: { className: "h-9 w-9", pixels: 36 },
};

/** The other person's photo, or their initial without one. */
export default function PersonAvatar({ person, size = "md" }) {
  const { className, pixels } = SIZES[size];
  return (
    <div className={`flex ${className} shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-amber-800 overflow-hidden`}>
      {person?.profilePhotoUrl ? (
        <img
          src={person.profilePhotoUrl}
          alt=""
          width={pixels}
          height={pixels}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitial(person?.fullName)
      )}
    </div>
  );
}
