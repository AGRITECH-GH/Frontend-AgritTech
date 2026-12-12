import { BadgeCheck, MapPin } from "lucide-react";
import { describeRole, describeVerification, formatProfileDate } from "@/lib/publicProfile";

/** Who the user is: photo or initial, name, badge, role, region and when they joined. */
export default function ProfileHeader({ profile }) {
  return (
    <section className="rounded-3xl border border-border/60 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {profile.profilePhotoUrl ? (
          <img src={profile.profilePhotoUrl} alt="" width={96} height={96} className="h-20 w-20 rounded-full object-cover" />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-600 text-3xl font-bold text-white"
          >
            {(profile.fullName?.[0] || "?").toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="break-words text-2xl font-bold">{profile.fullName}</h1>
            {profile.verificationBadge && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {describeVerification(profile)}
              </span>
            )}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span>{describeRole(profile.role)}</span>
            {profile.region && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {profile.region}
              </span>
            )}
          </p>
          <p className="mt-1 text-xs text-muted">On FarmBridge since {formatProfileDate(profile.createdAt)}</p>
        </div>
      </div>
    </section>
  );
}
