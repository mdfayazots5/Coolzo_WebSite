import { motion } from "motion/react";
import { Phone, Mail, MapPin, MessageCircle, Clock, ShieldCheck, Loader2, ChevronDown } from "lucide-react";
import React, { useState } from "react";
import Container from "../components/Container";
import PageHeader from "../components/PageHeader";
import { useContent } from "../contexts/ContentContext";
import { useServiceAreas } from "../hooks/useServiceAreas";
import { ContactService } from "../services/contactService";

const SUBJECTS = ["General Inquiry", "Emergency Repair", "AMC Enrollment", "Installation Consultation"];

const CARD = "flex items-center gap-4 p-4 sm:block sm:p-6 bg-white rounded-xl border border-brand-navy/10";
const CARD_LINK = `${CARD} hover:border-brand-gold/30 transition-all group`;
const CARD_ICON = "text-brand-gold shrink-0 sm:mb-4";
const CARD_LABEL = "text-xs uppercase tracking-widest font-bold text-brand-navy/70 sm:mb-1";

export default function Contact() {
  const { getBlock } = useContent();
  const block = (key: string, fallback: string) => getBlock(key)?.content?.trim() || fallback;
  const phone = block("contact.phone", "7075949956");
  const whatsapp = block("contact.whatsapp", "7075949956");
  const email = block("contact.email", "mdfayazots5@gmail.com");
  const telDigits = phone.replace(/\D/g, "");
  const waDigits = (() => { const d = whatsapp.replace(/\D/g, ""); return d.length === 10 ? `91${d}` : d; })();

  // Heading is admin-editable (contact.areas.title); the list is shared with Home.
  const areasTitle = block("contact.areas.title", "Serving across Hyderabad");
  const areas = useServiceAreas();

  const [form, setForm] = useState({ name: "", mobile: "", email: "", subject: SUBJECTS[0], message: "" });
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [triedSubmit, setTriedSubmit] = useState(false);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const nameValid = form.name.trim().length >= 2;
  const mobileValid = /^[2-9]\d{9}$/.test(form.mobile.replace(/\D/g, ""));
  const showNameError = triedSubmit && !nameValid;
  const showMobileError = (triedSubmit || form.mobile.length === 10) && !mobileValid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTriedSubmit(true);
    if (!nameValid || !mobileValid || status === "submitting") return;
    setStatus("submitting");
    setErrorMsg("");
    try {
      await ContactService.submitLead({
        customerName: form.name.trim(),
        mobileNumber: form.mobile.replace(/\D/g, ""),
        emailAddress: form.email.trim() || undefined,
        sourceChannel: "web",
        inquiryNotes: `[${form.subject}] ${form.message}`.trim(),
      });
      setStatus("done");
    } catch (err) {
      const e2 = err as { message?: string } | undefined;
      setErrorMsg(e2?.message || "Couldn't send your inquiry. Please call or WhatsApp us instead.");
      setStatus("error");
    }
  };

  const inputClass =
    "w-full bg-white border border-brand-navy/30 rounded-lg px-4 py-3 text-brand-navy text-base focus:outline-none focus:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/60 transition-colors aria-[invalid=true]:border-red-600";
  const labelClass = "block text-sm font-semibold text-brand-navy";

  return (
    <div className="pt-32 lg:pt-28 pb-20 bg-brand-cream min-h-screen">
      <Container>
        <PageHeader
          eyebrow="Get in touch"
          title="We're here to help"
          intro="Emergency repair, a quote, or a question — reach us by phone, WhatsApp, or the form. We respond fast."
        />

        <div className="grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] gap-x-16 gap-y-8">
          {/* Contact info */}
          <div className="grid sm:grid-cols-2 gap-3 sm:gap-5 content-start">
            <a href={`tel:+91${telDigits}`} className={CARD_LINK}>
              <Phone className={CARD_ICON} size={22} />
              <div className="min-w-0">
                <p className={CARD_LABEL}>Call us</p>
                <p className="text-base font-serif text-brand-navy">+91 {phone}</p>
              </div>
            </a>
            <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noopener noreferrer" className={CARD_LINK}>
              <MessageCircle className={CARD_ICON} size={22} />
              <div className="min-w-0">
                <p className={CARD_LABEL}>WhatsApp</p>
                <p className="text-base font-serif text-brand-navy">Chat with us</p>
              </div>
            </a>
            <a href={`mailto:${email}`} className={CARD_LINK}>
              <Mail className={CARD_ICON} size={22} />
              <div className="min-w-0">
                <p className={CARD_LABEL}>Email</p>
                <p className="text-sm font-serif text-brand-navy break-all">{email}</p>
              </div>
            </a>
            <div className={CARD}>
              <Clock className={CARD_ICON} size={22} />
              <div className="min-w-0">
                <p className={CARD_LABEL}>Hours</p>
                <p className="text-base font-serif text-brand-navy">8 am to 10 pm</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white border border-brand-navy/10 shadow-xl p-5 sm:p-8 md:p-10 rounded-2xl lg:col-start-2 lg:row-start-1 lg:row-span-2 self-start">
            {status === "done" ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
                <div className="w-20 h-20 bg-brand-gold/20 rounded-full flex items-center justify-center mx-auto mb-7">
                  <ShieldCheck size={38} className="text-brand-gold" />
                </div>
                <h2 className="text-2xl font-serif text-brand-navy mb-3">Inquiry received</h2>
                <p className="text-brand-navy/70 text-base leading-relaxed mb-9 max-w-sm mx-auto">
                  Thanks, {form.name.split(" ")[0] || "there"} — our team will reach out shortly. For urgent help, call or WhatsApp us.
                </p>
                <button
                  type="button"
                  onClick={() => { setStatus("idle"); setTriedSubmit(false); setForm({ name: "", mobile: "", email: "", subject: SUBJECTS[0], message: "" }); }}
                  className="text-brand-gold-deep text-xs uppercase tracking-widest font-bold hover:text-brand-navy transition-colors min-h-[44px]"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <>
                <h2 className="text-2xl font-serif text-brand-navy mb-6">Send an inquiry</h2>
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="c-name" className={labelClass}>Full name *</label>
                      <input id="c-name" required type="text" maxLength={128} value={form.name} onChange={(e) => set("name", e.target.value)}
                        aria-invalid={showNameError} aria-describedby={showNameError ? "c-name-error" : undefined} className={inputClass} />
                      {showNameError && <p id="c-name-error" className="text-sm text-red-700">Enter your name.</p>}
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="c-phone" className={labelClass}>Phone *</label>
                      <input id="c-phone" required type="tel" inputMode="numeric" maxLength={10} value={form.mobile}
                        onChange={(e) => set("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                        aria-invalid={showMobileError} aria-describedby="c-phone-help" className={inputClass} />
                      <p id="c-phone-help" className={`text-sm ${showMobileError ? "text-red-700" : "text-brand-navy/70"}`}>
                        10-digit mobile number starting with 2 to 9.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="c-email" className={labelClass}>Email</label>
                    <input id="c-email" type="email" maxLength={128} value={form.email} onChange={(e) => set("email", e.target.value)} className={inputClass} />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="c-subject" className={labelClass}>Subject</label>
                    <div className="relative">
                      <select id="c-subject" value={form.subject} onChange={(e) => set("subject", e.target.value)} className={`${inputClass} appearance-none pr-12`}>
                        {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                      <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-brand-navy/70" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="c-message" className={labelClass}>Message</label>
                    <textarea id="c-message" rows={4} maxLength={480} value={form.message} onChange={(e) => set("message", e.target.value)} className={`${inputClass} resize-none`} />
                    <p className="text-sm text-brand-navy/70 text-right">{form.message.length} / 480</p>
                  </div>
                  {status === "error" && <p className="text-sm text-red-700">{errorMsg}</p>}
                  <button type="submit" disabled={status === "submitting"}
                    className="w-full bg-brand-gold text-brand-navy py-4 rounded-lg text-xs uppercase tracking-widest font-bold hover:bg-brand-navy hover:text-white transition-all shadow-xl min-h-[44px] flex items-center justify-center gap-2 disabled:cursor-wait">
                    {status === "submitting" ? <><Loader2 size={15} className="animate-spin" /> Sending…</> : "Submit inquiry"}
                  </button>
                  <p className="text-base text-brand-navy/70 text-center">We'll only use your details to respond to this inquiry.</p>
                </form>
              </>
            )}
          </div>

          {areas.length > 0 && (
            <div className="border-t border-brand-navy/10 pt-8 lg:col-start-1 lg:row-start-2">
              <h2 className="!text-xl font-serif text-brand-navy mb-5">{areasTitle}</h2>
              <ul className="grid grid-cols-2 gap-3">
                {areas.map((c) => (
                  <li key={c} className="flex items-center gap-2.5 text-brand-navy/80 text-base">
                    <MapPin size={14} className="text-brand-gold shrink-0" /> {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
