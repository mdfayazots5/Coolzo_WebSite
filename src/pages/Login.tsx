import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Phone, ArrowRight, AlertCircle } from "lucide-react";
import AccountLinks from "../components/AccountLinks";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getDashboardRoute } from "../utils/roleRoutes";

export default function Login() {
  const [otpSent, setOtpSent] = useState(false);
  const [timer, setTimer] = useState(0);
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginOtp, sendOtp } = useAuth();

  const startResendTimer = () => {
    setTimer(30);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const handleSendOtp = async () => {
    if (mobile.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setError(null);
    setIsSendingOtp(true);
    try {
      await sendOtp(mobile.trim());
      setOtpSent(true);
      setOtp("");
      startResendTimer();
    } catch (err: any) {
      const status = (err as any)?.status;
      if (status === 404) {
        setError("No account found with this number. Please register first.");
      } else {
        setError(err?.message ?? "Failed to send OTP. Please try again.");
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyAndLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Before a code is sent, the form's one button (and Enter) sends it.
    if (!otpSent) {
      await handleSendOtp();
      return;
    }
    if (!otp || otp.length < 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const currentUser = await loginOtp(mobile.trim(), otp.trim());
      // Honour ?returnUrl if present (set by ProtectedRoute when an
      // unauthenticated user tried to deep-link into the portal).
      // Fall back to the role-based dashboard if no returnUrl exists.
      const returnUrl = searchParams.get("returnUrl");
      const destination = returnUrl
        ? decodeURIComponent(returnUrl)
        : getDashboardRoute(currentUser);
      navigate(destination, { replace: true });
    } catch (err: any) {
      setError(err?.message ?? "Invalid OTP. Please try again.");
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
            Enter your mobile number to receive a one-time code.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6 flex items-start gap-3">
              <AlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
              <p className="text-xs text-red-600 font-medium">{error}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleVerifyAndLogin}>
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
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setMobile(digits);
                      setError(null);
                      if (otpSent) {
                        setOtpSent(false);
                        setOtp("");
                      }
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full bg-white border border-brand-navy/30 rounded-lg pl-12 pr-4 py-4 text-brand-navy text-base focus:outline-none focus:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/60 transition-colors"
                  />
                </div>
            </div>

            {/* OTP Entry — slides in after send */}
            <AnimatePresence>
              {otpSent && (
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap justify-between items-center gap-1">
                      <label htmlFor="login-otp" className="text-sm font-semibold text-brand-navy">
                        6-digit code
                      </label>
                      <span className="text-sm text-brand-navy/70">
                        Sent to {mobile}
                      </span>
                    </div>
                    <input
                      id="login-otp"
                      autoFocus
                      required
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => {
                        setOtp(e.target.value.replace(/\D/g, ""));
                        setError(null);
                      }}
                      placeholder="000000"
                      className="w-full bg-white border border-brand-navy/30 rounded-lg px-6 py-4 text-brand-navy text-center text-2xl font-serif tracking-[0.5em] focus:outline-none focus:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/60 transition-colors"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isSubmitting || isSendingOtp}
              className="w-full bg-brand-navy text-white py-5 rounded-lg text-xs uppercase tracking-widest font-bold hover:bg-brand-gold hover:text-brand-navy transition-all shadow-xl flex items-center justify-center gap-3 disabled:cursor-wait"
            >
              {otpSent
                ? isSubmitting ? "Verifying..." : "Verify and sign in"
                : isSendingOtp ? "Sending..." : "Send code"}
              <ArrowRight size={16} />
            </button>

            {otpSent && (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={timer > 0 || isSendingOtp}
                className="w-full min-h-[44px] text-sm font-semibold text-brand-navy underline underline-offset-4 disabled:no-underline disabled:text-brand-navy/70"
              >
                {timer > 0 ? `Resend code in ${timer}s` : "Resend code"}
              </button>
            )}
          </form>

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
