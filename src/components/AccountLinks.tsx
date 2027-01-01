import { ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";

/** Way out of the full-screen account pages: back to the site, or book as a guest. */
export default function AccountLinks() {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm">
      <Link to="/" className="inline-flex items-center gap-1 min-h-[44px] text-white/80 hover:text-white underline-offset-4 hover:underline">
        <ChevronLeft size={16} aria-hidden="true" /> Back to website
      </Link>
      <Link to="/book" className="inline-flex items-center min-h-[44px] text-brand-gold hover:text-white underline underline-offset-4">
        Book without signing in
      </Link>
    </div>
  );
}
