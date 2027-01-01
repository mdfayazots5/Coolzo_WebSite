import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Calendar,
  ChevronRight,
  Clock,
  User,
  XCircle,
  Download,
  RefreshCw,
  X,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { BookingService } from "../../services/bookingService";
import PageHeader from "./PageHeader";
import type { BookingListItemResponse } from "../../types/booking";

type BookingStatus = "All" | "Open" | "Completed" | "Cancelled";

function statusColor(status: string): string {
  const s = status?.toLowerCase() ?? '';
  if (s.includes('progress') || s.includes('route') || s.includes('arrived')) return 'text-blue-600 bg-blue-50';
  if (s.includes('scheduled') || s.includes('assigned')) return 'text-brand-gold bg-brand-gold/10';
  if (s.includes('complete') || s.includes('closed')) return 'text-green-600 bg-green-50';
  if (s.includes('cancel')) return 'text-red-600 bg-red-50';
  return 'text-[#6B7080] bg-brand-navy/5';
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function isOpen(status: string): boolean {
  const s = status?.toLowerCase() ?? '';
  return s.includes('progress') || s.includes('scheduled') || s.includes('assigned') || s.includes('route') || s.includes('arrived');
}

function isCompleted(status: string): boolean {
  const s = status?.toLowerCase() ?? '';
  return s.includes('complete') || s.includes('closed') || s.includes('paid');
}

function isCancelled(status: string): boolean {
  return status?.toLowerCase().includes('cancel') ?? false;
}

export default function BookingsList() {
  const [activeTab, setActiveTab] = useState<BookingStatus>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [bookings, setBookings] = useState<BookingListItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);

  const fetchBookings = useCallback(async (pageNum: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await BookingService.getMyBookings(pageNum, 10);
      setBookings(result.items ?? []);
      setHasNext(result.hasNext ?? false);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(page); }, [page]);

  const [downloadError, setDownloadError] = useState('');

  const downloadReport = async (booking: BookingListItemResponse) => {
    setDownloadError('');
    try {
      const url = URL.createObjectURL(await BookingService.downloadServiceReportPdf(booking.bookingId));
      const a = document.createElement('a');
      a.href = url;
      a.download = `service-report-${booking.bookingReference}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setDownloadError(`The service report for ${booking.bookingReference} is not available yet.`);
    }
  };

  const filtered = bookings.filter((b) => {
    const matchTab =
      activeTab === 'All' ||
      (activeTab === 'Open' && isOpen(b.currentStatus)) ||
      (activeTab === 'Completed' && isCompleted(b.currentStatus)) ||
      (activeTab === 'Cancelled' && isCancelled(b.currentStatus));
    const matchSearch =
      b.bookingReference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.serviceName?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="My Bookings" subtitle="Manage your service history">
        <div className="flex bg-white p-1 rounded-xl border border-brand-navy/10 shadow-sm overflow-x-auto no-scrollbar">
          {(["All", "Open", "Completed", "Cancelled"] as BookingStatus[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              aria-pressed={activeTab === tab}
              className={`flex-1 px-3 sm:px-6 min-h-[44px] rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === tab
                  ? "bg-brand-navy text-white shadow-lg"
                  : "text-brand-navy hover:bg-brand-navy/5"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </PageHeader>

      {/* Search */}
      <div className="bg-white p-4 sm:p-6 rounded-xl border border-brand-navy/5 shadow-sm mb-8">
        <div className="relative">
          <Search size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#6B7080]" />
          <input
            type="text"
            placeholder="Search by booking number or service"
            aria-label="Search by booking number or service"
            className="w-full bg-brand-navy/5 border border-transparent rounded-lg pl-14 pr-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {downloadError && <p role="alert" className="mb-4 text-sm text-red-600">{downloadError}</p>}

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-24">
          <Loader2 className="animate-spin text-brand-gold" size={40} />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-100 rounded-xl p-6 text-center">
          <p className="text-red-600 text-sm mb-4">{error}</p>
          <button
            onClick={() => fetchBookings(page)}
            className="min-h-[44px] px-4 text-sm font-semibold text-brand-navy hover:text-brand-gold transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Bookings List */}
      {!loading && !error && (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filtered.length > 0 ? (
              filtered.map((booking) => (
                <motion.div
                  key={booking.bookingId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white p-6 md:p-8 rounded-xl border border-brand-navy/5 shadow-sm hover:shadow-md transition-all group"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-8">
                    {/* SR & Service */}
                    <div className="flex items-center gap-4 sm:gap-6 lg:w-1/4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-navy/5 flex items-center justify-center text-brand-gold shrink-0">
                        {isCancelled(booking.currentStatus)
                          ? <XCircle size={20} className="text-red-600" />
                          : <Clock size={20} />}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#6B7080] mb-1">
                          {booking.bookingReference}
                        </p>
                        <h3 className="text-base sm:text-lg font-serif text-brand-navy">
                          {booking.serviceName}
                        </h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 lg:flex lg:flex-row lg:items-center gap-6 lg:gap-8 lg:flex-grow">
                      {/* Date & Time */}
                      <div className="flex items-center gap-4 lg:w-1/3">
                        <Calendar size={18} className="text-brand-navy/40" />
                        <div>
                          <p className={`text-sm font-bold ${isCancelled(booking.currentStatus) ? 'text-[#6B7080] line-through' : 'text-brand-navy'}`}>
                            {formatDate(booking.scheduledDate)}
                          </p>
                          <p className="text-xs text-[#6B7080]">
                            {isCancelled(booking.currentStatus) ? 'Visit will not happen' : booking.scheduledTime ?? '—'}
                          </p>
                        </div>
                      </div>

                      {/* Technician */}
                      {isCancelled(booking.currentStatus) ? (
                        <div className="hidden lg:block lg:w-1/3" />
                      ) : (
                        <div className="flex items-center gap-4 lg:w-1/3">
                          <div className="w-8 h-8 rounded-full bg-brand-navy/5 flex items-center justify-center shrink-0">
                            <User size={16} className="text-brand-navy/40" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-brand-navy">
                              {booking.technicianName ?? 'Pending Assignment'}
                            </p>
                            <p className="text-xs text-[#6B7080]">Technician</p>
                          </div>
                        </div>
                      )}

                      {/* Status & Actions */}
                      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 lg:gap-4 lg:w-1/3 col-span-2 lg:col-auto">
                        <span className={`text-xs font-semibold px-4 py-1.5 rounded-full ${statusColor(booking.currentStatus)}`}>
                          {booking.currentStatus}
                        </span>

                        <div className="flex items-center gap-2">
                          {isCancelled(booking.currentStatus) && (
                            <Link
                              to="/portal/book"
                              className="inline-flex items-center min-h-[44px] px-4 bg-brand-navy text-white rounded-lg text-sm font-semibold hover:bg-brand-gold hover:text-brand-navy transition-all whitespace-nowrap"
                            >
                              Book again
                            </Link>
                          )}
                          {isOpen(booking.currentStatus) && (
                            <Link
                              to={`/portal/bookings/${booking.bookingId}`}
                              className="p-3 bg-brand-gold text-brand-navy rounded-lg hover:bg-brand-navy hover:text-white transition-all shadow-sm"
                            >
                              <RefreshCw size={16} />
                            </Link>
                          )}
                          {isCompleted(booking.currentStatus) && (
                            <button
                              type="button"
                              onClick={() => downloadReport(booking)}
                              aria-label="Download service report"
                              title="Download service report"
                              className="w-11 h-11 flex items-center justify-center border border-brand-navy/20 text-brand-navy hover:text-brand-gold hover:border-brand-gold transition-all rounded-lg"
                            >
                              <Download size={16} aria-hidden="true" />
                            </button>
                          )}
                          {booking.currentStatus?.toLowerCase().includes('scheduled') && (
                            // There is no customer cancel API, so this raises a support request.
                            <Link
                              to={`/portal/support/new?subject=${encodeURIComponent(`Cancel booking ${booking.bookingReference}`)}`}
                              aria-label="Request cancellation"
                              title="Request cancellation"
                              className="inline-flex items-center gap-1 min-h-[44px] px-3 border border-red-200 text-red-600 hover:bg-red-50 transition-all rounded-lg text-sm font-semibold whitespace-nowrap"
                            >
                              <X size={16} aria-hidden="true" /> Cancel
                            </Link>
                          )}
                          <Link
                            to={`/portal/bookings/${booking.bookingId}`}
                            aria-label="View booking details"
                            className="w-11 h-11 flex items-center justify-center border border-brand-navy/20 text-brand-navy hover:text-brand-gold hover:border-brand-gold transition-all rounded-lg"
                          >
                            <ChevronRight size={16} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-24 bg-white rounded-xl border border-brand-navy/5 border-dashed"
              >
                <div className="w-24 h-24 bg-brand-navy/5 rounded-full flex items-center justify-center mx-auto mb-8">
                  <Search size={40} className="text-brand-navy/20" />
                </div>
                <h3 className="text-2xl font-serif text-brand-navy mb-4">No bookings found.</h3>
                <p className="text-[#6B7080] text-sm mb-10 max-w-xs mx-auto">
                  We couldn't find any bookings matching your current filters.
                </p>
                <Link
                  to="/book"
                  className="inline-flex items-center gap-3 bg-brand-navy text-white px-10 py-4 rounded-lg text-sm font-semibold hover:bg-brand-gold transition-all"
                >
                  Book Your First Service <ArrowRight size={14} />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && (filtered.length > 0 || page > 1) && (
        <div className="mt-12 flex justify-center gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-6 h-11 rounded-lg border border-brand-navy/20 flex items-center justify-center text-sm font-semibold text-brand-navy hover:bg-brand-navy hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Prev
          </button>
          <span className="px-4 h-11 flex items-center text-sm text-[#6B7080]">
            Page {page}
          </span>
          <button
            disabled={!hasNext}
            onClick={() => setPage((p) => p + 1)}
            className="px-6 h-11 rounded-lg border border-brand-navy/20 flex items-center justify-center text-sm font-semibold text-brand-navy hover:bg-brand-navy hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
