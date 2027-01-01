import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  ChevronLeft,
  ChevronDown,
  CheckCircle2,
  ArrowRight,
  Info,
  AlertCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useContent } from "../../contexts/ContentContext";
import { TicketService } from "../../services/ticketService";
import type { SupportTicketLookupItem } from "../../types/ticket";

interface TicketForm {
  subject: string;
  categoryId: number | '';
  priorityId: number | '';
  description: string;
}

export default function NewTicket() {
  const { getBlock } = useContent();
  const phone = getBlock("contact.phone")?.content?.trim() || "7075949956";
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
  const [showErrors, setShowErrors] = useState(false);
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
        // Default to the middle priority so an urgent problem is not sent as Low by accident.
        const normal = pris.find((p) => /normal|medium/i.test(p.name));
        if (normal) setForm((f) => ({ ...f, priorityId: normal.id }));
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowErrors(true);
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
          <p className="text-sm font-semibold text-brand-gold-deep mb-6">
            {createdTicketNumber}
          </p>
          <p className="text-[#6B7080] text-sm mb-10 leading-relaxed">
            Your support request has been received. Our team typically responds within 4 working hours.
            You can track the progress in your tickets list.
          </p>
          <div className="space-y-4">
            <button
              onClick={() => navigate(`/portal/support/${createdTicketId}`)}
              className="w-full bg-brand-navy text-white py-4 rounded-lg text-sm font-semibold hover:bg-brand-gold transition-all flex items-center justify-center gap-3"
            >
              View Ticket Details <ArrowRight size={16} />
            </button>
            <button
              onClick={() => navigate("/portal/support")}
              className="w-full py-4 text-sm font-semibold text-brand-navy hover:text-brand-gold transition-colors"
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
          className="inline-flex items-center gap-2 min-h-[44px] text-[#6B7080] hover:text-brand-navy text-sm font-semibold transition-colors mb-4"
        >
          <ChevronLeft size={16} /> Back to Support
        </Link>
        <h1 className="text-3xl sm:text-4xl font-serif text-brand-navy mb-2">Raise New Ticket</h1>
        <p className="text-sm text-[#6B7080]">
          How can we assist you today? All fields are required.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-10 md:p-12 rounded-xl border border-brand-navy/5 shadow-sm">
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          <div className="space-y-2">
            <label htmlFor="ticket-subject" className="text-sm font-semibold text-brand-navy">Subject (required)</label>
            <input
              id="ticket-subject"
              required
              type="text"
              placeholder="Briefly describe the issue"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors"
            />
            {showErrors && !form.subject.trim() && <p role="alert" className="text-sm text-red-600">Enter a subject.</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-6 sm:gap-10">
            <div className="space-y-2">
              <label htmlFor="ticket-category" className="text-sm font-semibold text-brand-navy">Category (required)</label>
              <div className="relative group">
                <select
                  id="ticket-category"
                  value={form.categoryId}
                  onChange={(e) => setForm((f) => ({ ...f, categoryId: Number(e.target.value) }))}
                  className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors appearance-none"
                >
                  <option value="" disabled>Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[#6B7080] group-focus-within:text-brand-gold transition-colors">
                  <ChevronDown size={16} />
                </div>
              </div>
              {showErrors && form.categoryId === '' && <p role="alert" className="text-sm text-red-600">Select a category.</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="ticket-priority" className="text-sm font-semibold text-brand-navy">Priority (required)</label>
              <div className="relative group">
                <select
                  id="ticket-priority"
                  value={form.priorityId}
                  onChange={(e) => setForm((f) => ({ ...f, priorityId: Number(e.target.value) }))}
                  className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors appearance-none"
                >
                  <option value="" disabled>Select priority</option>
                  {priorities.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[#6B7080] group-focus-within:text-brand-gold transition-colors">
                  <ChevronDown size={16} />
                </div>
              </div>
              {showErrors && form.priorityId === '' && <p role="alert" className="text-sm text-red-600">Select a priority.</p>}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="ticket-description" className="text-sm font-semibold text-brand-navy">
              Description (required)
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
            {showErrors && !form.description.trim() && <p role="alert" className="text-sm text-red-600">Describe the problem.</p>}
          </div>

          <div className="pt-8 border-t border-brand-navy/5 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-4 text-[#6B7080]">
              <AlertCircle size={18} className="text-brand-gold" />
              <p className="text-sm">Expected response time: 4 hours</p>
            </div>
            {submitError && <p role="alert" className="text-sm text-red-600">{submitError}</p>}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full md:w-auto bg-brand-navy text-white px-12 py-4 rounded-lg text-sm font-semibold hover:bg-brand-gold hover:text-brand-navy transition-all shadow-xl flex items-center justify-center gap-3"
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
            For fire or smoke, switch off the power and call the fire service (101) first. For an urgent
            cooling or water leak problem, call us.
          </p>
          <a href={`tel:+91${phone.replace(/\D/g, "")}`} className="mt-3 inline-flex items-center min-h-[44px] whitespace-nowrap text-sm font-bold text-brand-navy underline">
            +91 {phone}
          </a>
        </div>
      </div>
    </div>
  );
}
