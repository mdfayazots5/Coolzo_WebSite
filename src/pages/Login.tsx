import React, { useState } from "react";
import { motion } from "motion/react";
import { Phone, ArrowRight, AlertCircle } from "lucide-react";
import AccountLinks from "../components/AccountLinks";
import PasswordField from "../components/PasswordField";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useOfficePhone } from "../hooks/useOfficePhone";
import { getDashboardRoute } from "../utils/roleRoutes";

export default function Login() {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const office = useOfficePhone();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mobile.length !== 10) {
      setError("Enter your 10-digit mobile number.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const currentUser = await login(mobile, password);
      // Honour ?returnUrl if present (set by ProtectedRoute when an
      // unauthenticated user tried to deep-link into the portal).
      // Fall back to the role-based dashboard if no returnUrl exists.
      const returnUrl = searchParams.get("returnUrl");
      const destination = returnUrl
        ? decodeURIComponent(returnUrl)
        : getDashboardRoute(currentUser);
      navigate(destination, { replace: true });
    } catch (err: any) {
      setError(err?.status === 401 ? "Wrong mobile number or password." : err?.message ?? "Sign-in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-navy flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-gold/5 skew-x-12 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-brand-gold/5 -skew-x-12 -translate-x-1/4" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="text-4xl font-serif font-bold tracking-tighter text-white mb-2 block">
            Coolzo
          </Link>
          <p className="text-white/75 text-sm">
            Modern AC service solutions
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white p-6 sm:p-10 md:p-12 rounded-xl border border-brand-gold/20 shadow-2xl">
          <h1 className="text-2xl sm:text-3xl font-serif text-brand-navy mb-2 text-center">
            Welcome back
          </h1>
          <p className="text-center text-brand-navy/70 text-base mb-8">
            Sign in with your mobile number and password.
          </p>

          {error && (
            <div role="alert" className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6 flex items-start gap-3">
              <AlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
              <p className="text-xs text-red-600 font-medium">{error}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit} noValidate>
            {/* Mobile Number */}
            <div className="space-y-2">
              <label htmlFor="login-mobile" className="block text-sm font-semibold text-brand-navy">
                Mobile number
              </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-navy/70" aria-hidden="true" />
                  <input
                    id="login-mobile"
                    required
                    type="tel"
                    inputMode="numeric"
                    autoComplete="username"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                      setError(null);
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full bg-white border border-brand-navy/30 rounded-lg pl-12 pr-4 py-4 text-brand-navy text-base focus:outline-none focus:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/60 transition-colors"
                  />
                </div>
            </div>

            <PasswordField
              id="login-password"
              label="Password"
              autoComplete="current-password"
              value={password}
              onChange={(value) => { setPassword(value); setError(null); }}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-navy text-white py-5 rounded-lg text-xs uppercase tracking-widest font-bold hover:bg-brand-gold hover:text-brand-navy transition-all shadow-xl flex items-center justify-center gap-3 disabled:cursor-wait"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
              <ArrowRight size={16} />
            </button>
          </form>

          <p className="text-sm text-brand-navy/70 mt-6 text-center leading-relaxed">
            Forgot your password, or never set one? Call us on{" "}
            <a href={office.tel} className="inline-block py-2 font-semibold text-brand-gold-deep underline underline-offset-4 whitespace-nowrap">
              {office.phone}
            </a>{" "}
            and the office will reset it for you.
          </p>

          <p className="text-center text-sm text-brand-navy/70 mt-8 pt-6 border-t border-brand-navy/10">
            New to Coolzo?{" "}
            <Link to="/register" className="font-semibold text-brand-gold-deep underline underline-offset-4 hover:text-brand-navy">
              Create an account
            </Link>
          </p>
        </div>

        <AccountLinks />
      </motion.div>
    </div>
  );
}
