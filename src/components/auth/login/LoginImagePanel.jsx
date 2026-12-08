import { Link } from "react-router-dom";
import logo from "@/assets/logo.svg";
import signInBg from "@/assets/SignIn.webp";

/** The photo half of the page on large screens, with the brand and tagline. */
export default function LoginImagePanel() {
  return (
    <div
      className="hidden lg:flex lg:w-1/2 relative flex-col justify-end p-10"
      style={{
        backgroundImage: `url(${signInBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-black/45" />

      <div className="relative z-10">
        <Link to="/" className="flex items-center gap-2 mb-6">
          <img
            src={logo}
            alt="FarmBridge logo"
            className="h-7 w-7 shrink-0"
          />
          <span className="text-white font-semibold text-lg tracking-tight">
            FarmBridge
          </span>
        </Link>

        <h2 className="text-white font-bold text-4xl leading-[1.15] mb-4">
          Fresh produce,
          <br />
          straight from
          <br />
          Ghana&apos;s farmers.
        </h2>

        <p className="text-white/70 text-sm leading-relaxed">
          Connecting farmers and buyers directly
          <br />
          through trust and transparency.
        </p>
      </div>
    </div>
  );
}
