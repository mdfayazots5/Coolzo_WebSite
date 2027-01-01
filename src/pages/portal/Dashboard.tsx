import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ShieldCheck,
  Calendar,
  ArrowRight,
  ChevronRight,
  FileText,
  HelpCircle,
  Star,
  Loader2,
  AirVent,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { BookingService } from "../../services/bookingService";
import { AmcService } from "../../services/amcService";
import { EquipmentService } from "../../services/equipmentService";
import { equipmentLabels } from "./equipmentLabels";
import type { BookingListItemResponse } from "../../types/booking";
import type { CustomerAmcResponse } from "../../types/amc";
import type { CustomerEquipmentResponse } from "../../types/equipment";

function statusColor(status: string): string {
  const s = status?.toLowerCase() ?? '';
  if (s.includes('progress') || s.includes('route') || s.includes('arrived')) return 'text-blue-700 bg-blue-50';
  if (s.includes('scheduled') || s.includes('assigned')) return 'text-brand-gold-deep bg-brand-gold/10';
  if (s.includes('complete') || s.includes('paid') || s.includes('closed')) return 'text-green-700 bg-green-50';
  if (s.includes('cancel')) return 'text-red-700 bg-red-50';
  return 'text-brand-navy bg-brand-navy/5';
}

function greeting(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const linkClass = "inline-flex items-center min-h-[44px] text-sm font-semibold text-brand-gold-deep hover:text-brand-navy transition-colors";

export default function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingListItemResponse[]>([]);
  const [bookingsFailed, setBookingsFailed] = useState(false);
  const [amc, setAmc] = useState<CustomerAmcResponse | null>(null);
  const [equipment, setEquipment] = useState<CustomerEquipmentResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const firstName = user?.fullName?.split(' ')[0] ?? 'User';
  const now = new Date();
  const today = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  useEffect(() => {
    let cancelled = false;

    const fetchAll = async () => {
      try {
        const [bookingResult, amcResult, equipmentResult] = await Promise.allSettled([
          BookingService.getMyBookings(1, 10),
          AmcService.getMySubscriptions(),
          EquipmentService.getMyEquipment(),
        ]);

        if (cancelled) return;

        if (bookingResult.status === 'fulfilled') {
          setBookings(bookingResult.value.items ?? []);
        } else {
          setBookingsFailed(true);
        }
        if (amcResult.status === 'fulfilled') {
          setAmc(amcResult.value?.[0] ?? null);
        }
        if (equipmentResult.status === 'fulfilled') {
          setEquipment(equipmentResult.value ?? []);
        }
      } catch {
        // individual failures already handled via allSettled
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAll();
    return () => { cancelled = true; };
  }, []);

  // Newest first, so the first row is the latest booking whatever its status.
  const latestFirst = [...bookings].sort((a, b) => b.bookingId - a.bookingId);

  const activeJob = latestFirst.find((b) => !/cancel|complete|closed|paid/i.test(b.currentStatus ?? ''));

  const recentBookings = latestFirst
    .filter((b) => b.bookingId !== activeJob?.bookingId)
    .slice(0, 3);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-brand-gold" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Personalized Greeting */}
      <div className="mb-8 lg:mb-12">
        <h1 className="text-3xl sm:text-4xl font-serif text-brand-navy mb-2">
          {greeting(now.getHours())}, {firstName}.
        </h1>
        <p className="text-sm text-[#6B7080]">{today}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-8">

          {/* Active Job Status Card */}
          {activeJob ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-brand-navy p-6 sm:p-8 md:p-10 rounded-xl text-white relative overflow-hidden shadow-2xl"
            >
              <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-gold/5 skew-x-12 translate-x-1/4" />
              <div className="relative z-10">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 sm:gap-0 mb-8">
                  <div>
                    <span className="bg-brand-gold text-brand-navy px-3 py-1 rounded-full text-xs font-semibold mb-3 inline-block">
                      Current booking
                    </span>
                    <h3 className="text-xl sm:text-2xl font-serif">{activeJob.serviceName}</h3>
                    <p className="text-white/70 text-sm mt-1">
                      {activeJob.bookingReference}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-brand-gold text-xl sm:text-2xl font-serif mb-1 capitalize">
                      {activeJob.currentStatus}
                    </p>
                    <p className="text-white/70 text-xs">Current status</p>
                  </div>
                </div>

                {activeJob.technicianName && (
                  <div className="flex items-center gap-6 mb-10">
                    <div className="w-14 h-14 shrink-0 rounded-full border-2 border-brand-gold bg-brand-gold/20 flex items-center justify-center text-brand-gold font-bold text-lg">
                      {activeJob.technicianName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold mb-1">{activeJob.technicianName}</p>
                      {activeJob.technicianRating && (
                        <div className="flex items-center gap-2">
                          <div className="flex gap-0.5 text-brand-gold">
                            {[1, 2, 3, 4, 5].map((i) => (
                              <Star
                                key={i}
                                size={10}
                                className={i <= Math.round(activeJob.technicianRating!) ? 'fill-brand-gold' : 'opacity-30'}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-white/70">
                            Certified Technician
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="ml-auto flex items-center gap-3 text-brand-gold">
                      <div className="w-2 h-2 bg-brand-gold rounded-full animate-ping" />
                      <span className="text-xs font-semibold whitespace-nowrap">
                        Live
                      </span>
                    </div>
                  </div>
                )}

                <Link
                  to={`/portal/bookings/${activeJob.bookingId}`}
                  className="inline-flex items-center gap-3 bg-brand-gold text-brand-navy px-10 py-4 rounded-lg text-sm font-semibold hover:bg-white transition-all shadow-xl"
                >
                  Track job <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="bg-brand-navy p-6 sm:p-8 rounded-xl text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <h3 className="text-xl sm:text-2xl font-serif mb-1">
                  {bookingsFailed ? 'Bookings could not be loaded' : 'No upcoming visit'}
                </h3>
                <p className="text-sm text-white/70">
                  {bookingsFailed ? 'Refresh the page to try again.' : 'Book a service when your AC needs attention.'}
                </p>
              </div>
              <Link
                to="/portal/book"
                className="inline-flex items-center justify-center gap-3 bg-brand-gold text-brand-navy px-8 py-3 min-h-[44px] rounded-lg text-sm font-semibold hover:bg-white transition-all whitespace-nowrap"
              >
                Book service <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {/* Latest bookings, any status */}
          {recentBookings.length > 0 && (
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-brand-navy/5 shadow-sm">
              <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                <h3 className="text-xl font-serif text-brand-navy">Latest bookings</h3>
                <Link to="/portal/bookings" className={linkClass}>
                  View all bookings
                </Link>
              </div>
              <div className="space-y-2">
                {recentBookings.map((booking) => (
                  <Link
                    key={booking.bookingId}
                    to={`/portal/bookings/${booking.bookingId}`}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl hover:bg-brand-navy/5 transition-colors group gap-3"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-brand-navy/5 flex items-center justify-center text-[#6B7080] shrink-0">
                        <Calendar size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-brand-navy">{booking.serviceName}</p>
                        <p className="text-xs text-[#6B7080]">
                          {booking.bookingReference} ·{' '}
                          {new Date(booking.scheduledDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColor(booking.currentStatus)}`}>
                        {booking.currentStatus}
                      </span>
                      <ChevronRight
                        size={16}
                        className="text-brand-navy/40 group-hover:text-brand-gold transition-colors hidden sm:block"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Quick Action Bar */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { name: 'My bookings', icon: <Calendar size={20} />, path: '/portal/bookings' },
              { name: 'Invoices', icon: <FileText size={20} />, path: '/portal/invoices' },
              { name: 'Get support', icon: <HelpCircle size={20} />, path: '/portal/support' },
            ].map((action) => (
              <Link
                key={action.name}
                to={action.path}
                className="bg-white px-2 py-5 sm:p-6 rounded-lg border border-brand-navy/10 hover:border-brand-gold/50 transition-all group text-center shadow-sm"
              >
                <div className="text-brand-navy group-hover:text-brand-gold transition-colors mb-3 flex justify-center">
                  {action.icon}
                </div>
                <p className="text-sm font-semibold text-brand-navy">
                  {action.name}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-8">

          {/* Upcoming AMC Visit Card */}
          <div className="bg-white p-8 rounded-xl border border-brand-navy/5 shadow-sm">
            <ShieldCheck className="text-brand-gold mb-6" size={24} />
            {amc ? (
              <>
                <p className="text-xs font-semibold text-[#6B7080] mb-1">
                  Upcoming AMC visit
                </p>
                <h3 className="text-xl font-serif text-brand-navy mb-4">{amc.planName}</h3>
                <div className="flex items-center justify-between p-4 bg-brand-navy/5 rounded-xl mb-6">
                  <div>
                    <p className="text-lg font-serif text-brand-navy">
                      {amc.nextVisitDate
                        ? new Date(amc.nextVisitDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'TBD'}
                    </p>
                    <p className="text-xs text-[#6B7080]">
                      Next visit
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-serif text-brand-gold-deep">{amc.visitsRemaining}</p>
                    <p className="text-xs text-[#6B7080]">
                      Visits left
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-brand-navy mb-2">
                  No active AMC plan
                </p>
                <p className="text-sm text-[#6B7080] mb-4 leading-relaxed">
                  Protect your ACs with a comprehensive annual maintenance plan.
                </p>
              </>
            )}
            <Link
              to="/portal/amc"
              className="w-full inline-flex items-center justify-center gap-2 border border-brand-navy/20 py-3 min-h-[44px] rounded-lg text-sm font-semibold hover:bg-brand-navy hover:text-white transition-all"
            >
              {amc ? 'View AMC plan' : 'Explore AMC plans'}
            </Link>
          </div>

          {/* AC units quick view */}
          <div className="bg-white p-8 rounded-xl border border-brand-navy/5 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-serif text-brand-navy">AC units</h3>
              <Link to="/portal/equipment" className={linkClass}>
                Manage
              </Link>
            </div>
            {equipment.length > 0 ? (
              <div className="space-y-4">
                {equipment.slice(0, 3).map((eq) => {
                  const unit = equipmentLabels(eq);
                  return (
                    <div
                      key={eq.equipmentId}
                      className="flex items-center gap-4 p-3 rounded-xl border border-brand-navy/10"
                    >
                      <div className="w-10 h-10 bg-brand-navy/5 rounded-xl flex items-center justify-center text-brand-navy shrink-0">
                        <AirVent size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-brand-navy">
                          {[unit.title, unit.name].filter(Boolean).join(' ')}
                        </p>
                        {(eq.location || unit.title !== unit.typeLabel) && (
                          <p className="text-xs text-[#6B7080]">
                            {eq.location || unit.typeLabel}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-[#6B7080] text-center py-4">
                No AC units added yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
