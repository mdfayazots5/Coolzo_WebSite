import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  ChevronLeft,
  Paperclip,
  CheckCircle2,
  ArrowRight,
  Info,
  AlertCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { TicketService } from "../../services/ticketService";
import type { SupportTicketLookupItem } from "../../types/ticket";

interface TicketForm {
  subject: string;
  categoryId: number | '';
  priorityId: number | '';
  description: string;
}

export default function NewTicket() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<SupportTicketLookupItem[]>([]);
  const [priorities, setPriorities] = useState<SupportTicketLookupItem[]>([]);
  const [form, setForm] = useState<TicketForm>({
    subject: new URLSearchParams(window.location.search).get('subject') ?? '',
    categoryId: '',
    priorityId: '',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [createdTicketId, setCreatedTicketId] = useState<number | null>(null);
  const [createdTicketNumber, setCreatedTicketNumber] = useState('');

  useEffect(() => {
    Promise.allSettled([
      TicketService.getCategories(),
      TicketService.getPriorities(),
    ]).then(([catResult, priResult]) => {
      if (catResult.status === 'fulfilled') {
        const cats = catResult.value ?? [];
        setCategories(cats);
        if (cats.length > 0) setForm((f) => ({ ...f, categoryId: cats[0].id }));
      }
      if (priResult.status === 'fulfilled') {
        const pris = priResult.value ?? [];
        setPriorities(pris);
        if (pris.length > 0) setForm((f) => ({ ...f, priorityId: pris[0].id }));
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim() || form.categoryId === '' || form.priorityId === '') return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const ticket = await TicketService.createTicket({
        subject: form.subject,
        categoryId: Number(form.categoryId),
        priorityId: Number(form.priorityId),
        description: form.description,
      });
      setCreatedTicketId(ticket.supportTicketId);
      setCreatedTicketNumber(ticket.ticketNumber);
    } catch {
      setSubmitError('Your ticket was not sent. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdTicketId !== null) {
    return (
      <div className="max-w-xl mx-auto py-12 md:py-20 text-center px-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 sm:p-12 rounded-xl border border-brand-navy/5 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-brand-gold" />
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 size={40} className="text-green-600" />
          </div>
          <h2 className="text-3xl font-serif text-brand-navy mb-4">Ticket Raised.</h2>
          <p className="text-[10px] uppercase tracking-widest font-bold text-brand-gold mb-6">
            {createdTicketNumber}
          </p>
          <p className="text-brand-navy/50 text-sm mb-10 leading-relaxed">
            Your support request has been received. Our team typically responds within 4 working hours.
            You can track the progress in your tickets list.
          </p>
          <div className="space-y-4">
            <button
              onClick={() => navigate(`/portal/support/${createdTicketId}`)}
              className="w-full bg-brand-navy text-white py-4 rounded-lg text-[10px] uppercase tracking-widest font-bold hover:bg-brand-gold transition-all flex items-center justify-center gap-3"
            >
              View Ticket Details <ArrowRight size={16} />
            </button>
            <button
              onClick={() => navigate("/portal/support")}
              className="w-full py-4 text-[10px] uppercase tracking-widest font-bold text-brand-navy/40 hover:text-brand-navy transition-colors"
            >
              Back to Support
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8 lg:mb-12">
        <Link
          to="/portal/support"
          className="flex items-center gap-2 text-brand-navy/40 hover:text-brand-navy text-[10px] uppercase tracking-widest font-bold transition-colors mb-6 sm:mb-8"
        >
          <ChevronLeft size={14} /> Back to Support
        </Link>
        <h1 className="text-3xl sm:text-4xl font-serif text-brand-navy mb-2">Raise New Ticket</h1>
        <p className="text-brand-navy/40 text-[10px] uppercase tracking-[0.3em] font-bold">
          How can we assist you today?
        </p>
      </div>

      <div className="bg-white p-6 sm:p-10 md:p-12 rounded-xl border border-brand-navy/5 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-2">
            <label htmlFor="ticket-subject" className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Subject</label>
            <input
              id="ticket-subject"
              required
              type="text"
              placeholder="Briefly describe the issue"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-6 sm:gap-10">
            <div className="space-y-2">
              <label htmlFor="ticket-category" className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Category</label>
              <div className="relative group">
                <select
                  id="ticket-category"
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: Number(e.target.value) }))}
                  className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors appearance-none"
                >
                  {categories.length === 0 ? (
                    <>
                      <option value={1}>Booking Issue</option>
                      <option value={2}>Technician Concern</option>
                      <option value={3}>Invoice Query</option>
                      <option value={4}>AMC Query</option>
                      <option value={5}>General Inquiry</option>
                    </>
                  ) : (
                    categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))
                  )}
                </select>
                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-brand-navy/30 group-focus-within:text-brand-gold transition-colors">
                  <ArrowRight size={14} className="rotate-90" />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="ticket-priority" className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Priority</label>
              <div className="relative group">
                <select
                  id="ticket-priority"
                  value={form.priorityId}
                  onChange={(e) => setForm((f) => ({ ...f, priorityId: Number(e.target.value) }))}
                  className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors appearance-none"
                >
                  {priorities.length === 0 ? (
                    <>
                      <option value={1}>Low</option>
                      <option value={2}>Medium</option>
                      <option value={3}>High</option>
                    </>
                  ) : (
                    priorities.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))
                  )}
                </select>
                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-brand-navy/30 group-focus-within:text-brand-gold transition-colors">
                  <ArrowRight size={14} className="rotate-90" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="ticket-description" className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">
              Detailed Description
            </label>
            <textarea
              id="ticket-description"
              required
              placeholder="Please provide as much detail as possible to help us resolve your issue faster."
              maxLength={1024}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors h-48 resize-none"
            />
          </div>

          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">
              Attachments (Max 3 files, 5MB each)
            </label>
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                className="w-24 h-24 border-2 border-dashed border-brand-navy/10 rounded-lg flex flex-col items-center justify-center text-brand-navy/20 hover:border-brand-gold hover:text-brand-gold transition-all"
              >
                <Paperclip size={24} />
                <span className="text-[8px] uppercase tracking-widest font-bold mt-2">Add File</span>
              </button>
            </div>
          </div>

          <div className="pt-8 border-t border-brand-navy/5 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-4 text-brand-navy/40">
              <AlertCircle size={18} className="text-brand-gold" />
              <p className="text-[10px] uppercase tracking-widest font-bold">Expected response time: 4 Hours</p>
            </div>
            {submitError && <p role="alert" className="text-sm text-red-600">{submitError}</p>}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full md:w-auto bg-brand-navy text-white px-12 py-5 rounded-lg text-[10px] uppercase tracking-widest font-bold hover:bg-brand-gold hover:text-brand-navy transition-all shadow-xl flex items-center justify-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>Submit Support Ticket <ArrowRight size={16} /></>
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="mt-12 p-8 bg-brand-navy/5 rounded-xl flex gap-6">
        <Info size={24} className="text-brand-gold shrink-0" />
        <div>
          <h4 className="text-sm font-bold text-brand-navy mb-2">Urgent Issue?</h4>
          <p className="text-xs text-brand-navy/60 leading-relaxed">
            If you are experiencing an emergency (e.g. electrical fire or major flooding), please call our 24/7
            Priority Concierge at <span className="text-brand-navy font-bold">+91 1800-COOLZO</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
