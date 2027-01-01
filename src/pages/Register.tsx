import React, { useState, FormEvent } from "react";
import { motion } from "motion/react";
import { User, Phone, ArrowRight, AlertCircle } from "lucide-react";
import AccountLinks from "../components/AccountLinks";
import PasswordField from "../components/PasswordField";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useOfficePhone } from "../hooks/useOfficePhone";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const office = useOfficePhone();

  const [formData, setFormData] = useState({ fullName: "", mobile: "", password: "", confirm: "" });
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const handleCreateAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[2-9]\d{9}$/.test(formData.mobile)) {
      setError("Enter your 10-digit mobile number.");
      return;
    }
    if (formData.password !== formData.confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setError(null);
    setIsCreating(true);
    try {
      await register(formData.fullName.trim(), formData.mobile, formData.password);
      navigate("/portal");
    } catch (err: any) {
      setError(err?.message ?? "Failed to create account.");
    } finally {
      setIsCreating(false);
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
        className="w-full max-w-lg relative z-10"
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

        {/* Card */}
        <div className="bg-white p-6 sm:p-10 md:p-12 rounded-xl border border-brand-gold/20 shadow-2xl">

          <div>
                <h1 className="text-2xl sm:text-3xl font-serif text-brand-navy mb-2">
                  Create account
                </h1>
                <p className="text-brand-navy/70 text-base mb-8">
                  Use your mobile number and choose a password.
                </p>

                {error && (
                  <div role="alert" className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6 flex items-start gap-3">
                    <AlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                    <p className="text-xs text-red-600 font-medium">{error}</p>
                  </div>
                )}

                <form className="space-y-6" onSubmit={handleCreateAccount}>
                  {/* Full Name */}
                  <div className="space-y-2">
                    <label htmlFor="reg-name" className="block text-sm font-semibold text-brand-navy">
                      Full Name
                    </label>
                    <div className="relative">
                      <User size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-navy/70" aria-hidden="true" />
                      <input
                        id="reg-name"
                        required
                        type="text"
                        maxLength={128}
                        value={formData.fullName}
                        autoComplete="name"
                        onChange={(e) => set("fullName", e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-white border border-brand-navy/30 rounded-lg pl-14 pr-6 py-4 text-brand-navy text-sm focus:outline-none focus:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/60 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Mobile */}
                  <div className="space-y-2">
                    <label htmlFor="reg-mobile" className="block text-sm font-semibold text-brand-navy">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-navy/70" aria-hidden="true" />
                      <input
                        id="reg-mobile"
                        required
                        type="tel"
                        inputMode="numeric"
                        autoComplete="username"
                        maxLength={10}
                        value={formData.mobile}
                        onChange={(e) => set("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                        placeholder="10-digit mobile number"
                        className="w-full bg-white border border-brand-navy/30 rounded-lg pl-14 pr-6 py-4 text-brand-navy text-sm focus:outline-none focus:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/60 transition-colors"
                      />
                    </div>
                  </div>

                  <PasswordField
                    id="reg-password"
                    label="Password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={(value) => set("password", value)}
                    hint="At least 10 characters, with a small letter and a number."
                  />
                  <PasswordField
                    id="reg-confirm"
                    label="Confirm password"
                    autoComplete="new-password"
                    value={formData.confirm}
                    onChange={(value) => set("confirm", value)}
                  />

                  {/* Terms */}
                  <label className="flex items-start gap-3 cursor-pointer py-2 min-h-[44px]">
                    <input
                      type="checkbox"
                      required
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 w-5 h-5 shrink-0 accent-brand-gold"
                    />
                    <span className="text-sm text-brand-navy leading-relaxed">
                      I accept the{" "}
                      <Link to="/terms" className="text-brand-gold-deep underline">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link to="/privacy" className="text-brand-gold-deep underline">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={isCreating || !termsAccepted}
                    className="w-full bg-brand-navy text-white py-5 rounded-lg text-xs uppercase tracking-widest font-bold hover:bg-brand-gold hover:text-brand-navy transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-40"
                  >
                    {isCreating ? "Creating account..." : "Create account"}
                    <ArrowRight size={16} />
                  </button>
                </form>
          </div>

          <p className="text-sm text-brand-navy/70 mt-6 text-center leading-relaxed">
            Booked with us before? Call us on{" "}
            <a href={office.tel} className="inline-block py-2 font-semibold text-brand-gold-deep underline underline-offset-4 whitespace-nowrap">
              {office.phone}
            </a>{" "}
            and we will set up your sign-in.
          </p>

          <p className="text-center text-sm text-brand-navy/70 mt-6 pt-6 border-t border-brand-navy/10">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-brand-gold-deep underline underline-offset-4 hover:text-brand-navy">
              Sign in
            </Link>
          </p>
        </div>

        <AccountLinks />
      </motion.div>
    </div>
  );
}
