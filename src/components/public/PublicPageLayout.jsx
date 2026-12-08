import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import PublicNavbar from "./PublicNavbar";

/** Navbar, a centred column and the footer, on the sign-up page's background. */
export default function PublicPageLayout({ title, intro, children }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#f0f2ec" }}>
      <PublicNavbar />
      <main className="flex-1 px-4 py-12">
        <div className="mx-auto w-full max-w-3xl">
          <header className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
            {intro && <p className="mx-auto mt-3 max-w-xl text-base text-gray-600">{intro}</p>}
          </header>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}

/** A white card with a heading, for one block of a public page. */
export function PublicSection({ title, icon: Icon, children }) {
  return (
    <section className="mb-4 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-900">
        {Icon && <Icon size={20} className="text-green-600" aria-hidden="true" />}
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Create-account and browse buttons that close each public page. */
export function PublicCallToAction() {
  return (
    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
      <Link
        to="/signup"
        className="w-full rounded-full bg-green-500 px-6 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-green-600 sm:w-auto"
      >
        Create an account
      </Link>
      <Link
        to="/marketplace"
        className="w-full rounded-full border border-gray-200 bg-white px-6 py-3 text-center text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 sm:w-auto"
      >
        Browse the marketplace
      </Link>
    </div>
  );
}
