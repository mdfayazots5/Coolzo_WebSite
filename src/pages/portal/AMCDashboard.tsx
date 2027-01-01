import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  ShieldCheck,
  Calendar,
  Clock,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AmcService } from "../../services/amcService";
import type { CustomerAmcResponse } from "../../types/amc";

function formatDate(dateStr?: string): string {
  if (!dateStr) return 'TBD';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function calcDaysToExpiry(endDate: string): number {
  return Math.ceil((new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function AMCDashboard() {
  const [amc, setAmc] = useState<CustomerAmcResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [past, setPast] = useState<CustomerAmcResponse[]>([]);
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    AmcService.getMySubscriptions()
      .then((list) => {
        const isPast = (s: CustomerAmcResponse) =>
          s.currentStatus?.toLowerCase() === 'expired' || s.currentStatus?.toLowerCase() === 'cancelled';
        setAmc(list?.find((s) => !isPast(s)) ?? null);
        setPast(list?.filter(isPast) ?? []);
      })
      .catch(() => setAmc(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-brand-gold" size={40} />
      </div>
    );
  }

  if (!amc) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-serif text-brand-navy mb-2">My AMC plans</h1>
          <p className="text-[#6B7080] text-xs uppercase tracking-[0.3em] font-bold">Protect your home's cooling</p>
        </div>

        <div className="bg-white p-12 md:p-20 rounded-xl border border-brand-navy/5 shadow-2xl text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-gold/5 skew-x-12 translate-x-1/4" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <ShieldCheck size={64} className="text-brand-gold mx-auto mb-8" />
            <h2 className="text-4xl font-serif text-brand-navy mb-6">No Active Protection Plan.</h2>
            <p className="text-[#6B7080] text-lg mb-12 leading-relaxed">
              Your AC units are currently not covered by a Coolzo AMC. Join our circle of smart property owners for priority response, unlimited service calls, and proactive maintenance.
            </p>

            <div className="grid md:grid-cols-3 gap-8 mb-12">
              {[
                { title: "Priority Response", icon: <Clock size={20} /> },
                { title: "Unlimited Calls", icon: <ShieldCheck size={20} /> },
                { title: "Free Spare Parts", icon: <ShieldCheck size={20} /> },
              ].map((benefit, i) => (
                <div key={i} className="p-6 bg-brand-navy/5 rounded-xl">
                  <div className="text-brand-gold mb-3 flex justify-center">{benefit.icon}</div>
                  <p className="text-xs uppercase tracking-widest font-bold text-brand-navy">{benefit.title}</p>
                </div>
              ))}
            </div>

            <Link
              to="/amc"
              className="inline-flex items-center gap-3 bg-brand-navy text-white px-12 py-5 rounded-lg text-xs uppercase tracking-widest font-bold hover:bg-brand-gold hover:text-brand-navy transition-all shadow-xl"
            >
              Explore AMC Plans <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const daysToExpiry = calcDaysToExpiry(amc.endDate);
  const completedVisits = amc.visits?.filter(
    (v) => v.visitStatus?.toLowerCase().includes('complete') || v.visitStatus?.toLowerCase().includes('done'),
  ) ?? [];

  // Upgrade, renewal and rescheduling have no customer API, so they raise a support request.
  const supportLink = (subject: string) => `/portal/support/new?subject=${encodeURIComponent(subject)}`;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8 mb-12">
        <div>
          <h1 className="text-3xl sm:text-4xl font-serif text-brand-navy mb-2">My AMC plans</h1>
          <p className="text-[#6B7080] text-xs uppercase tracking-[0.3em] font-bold">Professional protection active</p>
        </div>
        <div className="flex gap-4">
          <Link to={supportLink(`Upgrade AMC plan: ${amc.planName}`)} className="flex-1 sm:flex-initial text-center px-8 py-4 bg-brand-navy text-white rounded-lg text-sm font-semibold hover:bg-brand-gold hover:text-brand-navy transition-all shadow-lg">
            Request plan upgrade
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-8">

          {/* Active Contract Card */}
          <div className="bg-brand-navy p-8 sm:p-10 rounded-xl text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-gold/5 skew-x-12 translate-x-1/4" />
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-8 sm:gap-0 mb-12">
                <div>
                  <span className="bg-brand-gold text-brand-navy px-4 py-1.5 rounded-full text-xs uppercase tracking-widest font-bold mb-4 inline-block">
                    {amc.currentStatus}
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-serif">{amc.planName}</h2>
                </div>
                <div className="sm:text-right">
                  <p className="text-xs uppercase tracking-widest font-bold text-white/70 mb-1">Contract Period</p>
                  <p className="text-sm font-bold whitespace-nowrap">
                    {formatDate(amc.startDate)} — {formatDate(amc.endDate)}
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-10 lg:gap-12">
                <div className="order-2 md:order-1">
                  <div className="flex justify-between items-end mb-4">
                    <p className="text-xs uppercase tracking-widest font-bold text-white/70">Visit Utilization</p>
                    <p className="text-sm font-bold text-brand-gold">
                      {amc.visitsUsed} / {amc.numberOfVisits} Used
                    </p>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(amc.visitsUsed / amc.numberOfVisits) * 100}%` }}
                      className="h-full bg-brand-gold"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-6 order-1 md:order-2">
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10 shrink-0">
                    <p className="text-2xl font-serif text-brand-gold">{Math.max(0, daysToExpiry)}</p>
                    <p className="text-xs uppercase tracking-widest font-bold text-white/70">Days to Expiry</p>
                  </div>
                  <p className="text-xs text-white/70 leading-relaxed">
                    {daysToExpiry > 30
                      ? 'Your plan is healthy. No immediate action required.'
                      : 'Your plan is expiring soon. Consider renewing now.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Visit History */}
          <div className="bg-white p-6 sm:p-8 rounded-xl border border-brand-navy/5 shadow-sm">
            <h3 className="text-xl font-serif text-brand-navy mb-8">Visit History</h3>
            {completedVisits.length > 0 ? (
              <div className="space-y-4">
                {completedVisits.map((visit) => (
                  <div
                    key={visit.visitId}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 rounded-xl border border-brand-navy/5 hover:bg-brand-navy/5 transition-colors group gap-4 sm:gap-0"
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-navy/5 flex items-center justify-center text-[#6B7080] shrink-0">
                        <CheckCircle2 size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-brand-navy">
                          {visit.notes ?? 'Preventive Maintenance'}
                        </p>
                        <p className="text-xs uppercase tracking-widest text-[#6B7080]">
                          {formatDate(visit.scheduledDate)}
                          {visit.technicianName ? ` • ${visit.technicianName}` : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#6B7080] text-center py-6">No completed visits yet.</p>
            )}
          </div>

          {/* Past Contracts */}
          {past.length > 0 && (
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-brand-navy/5 shadow-sm">
              <button
                type="button"
                onClick={() => setShowPast((v) => !v)}
                aria-expanded={showPast}
                className="w-full min-h-[44px] flex items-center justify-between text-brand-navy hover:text-brand-gold transition-colors"
              >
                <h3 className="text-lg font-serif">Past contracts</h3>
                <ChevronRight size={20} className={showPast ? 'rotate-90 transition-transform' : 'transition-transform'} />
              </button>
              {showPast && (
                <ul className="mt-4 divide-y divide-brand-navy/10">
                  {past.map((p) => (
                    <li key={p.customerAmcId} className="py-3 text-sm text-brand-navy">
                      <span className="font-semibold">{p.planName}</span>
                      <span className="block text-[#6B7080]">
                        {formatDate(p.startDate)} to {formatDate(p.endDate)} · {p.currentStatus}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Column */}
        <div className="space-y-8">

          {/* Next Scheduled Visit */}
          <div className="bg-white p-8 rounded-xl border border-brand-navy/5 shadow-sm">
            <Calendar className="text-brand-gold mb-6" size={24} />
            <p className="text-xs uppercase tracking-widest font-bold text-[#6B7080] mb-1">
              Next Scheduled Visit
            </p>
            <h3 className="text-xl font-serif text-brand-navy mb-6">
              {formatDate(amc.nextVisitDate)}
            </h3>

            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-4 text-sm text-[#6B7080]">
                <Clock size={16} className="text-brand-gold" />
                <span>10:00 AM – 02:00 PM</span>
              </div>
              {amc.visits?.find((v) => v.visitStatus?.toLowerCase().includes('scheduled'))?.technicianName && (
                <div className="flex items-center gap-4 text-sm text-[#6B7080]">
                  <User size={16} className="text-brand-gold" />
                  <span>
                    {amc.visits?.find((v) => v.visitStatus?.toLowerCase().includes('scheduled'))?.technicianName} (Assigned)
                  </span>
                </div>
              )}
            </div>

            <Link to={supportLink(`Reschedule AMC visit: ${amc.planName}`)} className="block text-center w-full bg-brand-navy text-white py-4 rounded-lg text-sm font-semibold hover:bg-brand-gold hover:text-brand-navy transition-all">
              Request reschedule
            </Link>
          </div>

          {/* Renewal Section — show when expiring soon */}
          {daysToExpiry < 30 && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-red-50 p-8 rounded-xl border border-red-100"
            >
              <AlertCircle className="text-red-500 mb-4" size={24} />
              <h4 className="text-sm font-bold text-red-700 mb-2">Plan Expiring Soon</h4>
              <p className="text-xs text-red-600 leading-relaxed mb-6">
                Your protection expires in {Math.max(0, daysToExpiry)} days. Renew now to avoid any lapse
                in coverage and maintain your priority status.
              </p>
              <Link to={supportLink(`Renew AMC plan: ${amc.planName}`)} className="block text-center w-full bg-red-600 text-white py-4 rounded-lg text-sm font-semibold hover:bg-red-700 transition-all">
                Request renewal
              </Link>
            </motion.div>
          )}

          {/* AMC Benefits */}
          <div className="bg-brand-navy/5 p-8 rounded-xl">
            <h4 className="text-xs uppercase tracking-widest font-bold text-brand-navy mb-6">
              Your Professional Benefits
            </h4>
            <div className="space-y-4">
              {[
                "Unlimited Service Calls",
                "24/7 Priority Support",
                "Free Spare Parts Replacement",
                "Annual Gas Refill Included",
                "Digital Health Reports",
              ].map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 text-xs text-[#6B7080]">
                  <CheckCircle2 size={14} className="text-brand-gold" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
