import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  ChevronRight,
  Calendar,
  Search,
  X,
  Info,
  ArrowRight,
  MapPin,
  Loader2,
  AirVent,
} from "lucide-react";
import { Link } from "react-router-dom";
import { EquipmentService } from "../../services/equipmentService";
import PageHeader from "./PageHeader";
import { equipmentLabels } from "./equipmentLabels";
import type { CustomerEquipmentResponse, CreateCustomerEquipmentRequest } from "../../types/equipment";

interface EquipmentForm {
  brand: string;
  name: string;
  type: string;
  capacity: string;
  location: string;
  installYear: string;
}

const emptyForm: EquipmentForm = {
  brand: '',
  name: '',
  type: 'Split',
  capacity: '1.5 Ton',
  location: '',
  installYear: '',
};

function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export default function EquipmentList() {
  const [equipment, setEquipment] = useState<CustomerEquipmentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<EquipmentForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [searchTerm, setSearchTerm] = useState("");

  const loadEquipment = useCallback(async () => {
    try {
      const result = await EquipmentService.getMyEquipment();
      setEquipment(result ?? []);
    } catch {
      setEquipment([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadEquipment(); }, []);

  const hasUnits = equipment.length > 0;

  const filteredEquipment = equipment.filter((eq) =>
    [eq.brand, eq.location, eq.name, eq.type].join(' ').toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const openAdd = () => {
    setFormError('');
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload: CreateCustomerEquipmentRequest = {
        brand: form.brand,
        name: form.name,
        type: form.type,
        capacity: form.capacity,
        location: form.location || undefined,
        purchaseDate: form.installYear ? `${form.installYear}-01-01` : undefined,
      };
      await EquipmentService.createEquipment(payload);
      setIsModalOpen(false);
      await loadEquipment();
    } catch (err) {
      setFormError((err as { message?: string })?.message ?? 'The equipment could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="My AC units" subtitle="The air conditioners we look after for you">
        {hasUnits && (
          <button
            onClick={openAdd}
            className="w-full sm:w-auto flex items-center justify-center gap-3 bg-brand-navy text-white px-8 py-3 min-h-[44px] rounded-lg text-sm font-semibold hover:bg-brand-gold transition-all shadow-xl"
          >
            <Plus size={16} /> Add AC unit
          </button>
        )}
      </PageHeader>

      {/* Search */}
      {hasUnits && (
        <div className="bg-white p-6 rounded-xl border border-brand-navy/5 shadow-sm mb-12 max-w-md">
          <div className="relative">
            <Search size={18} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#6B7080]" />
            <input
              type="text"
              placeholder="Search by brand or room..."
              aria-label="Search AC units by brand or room"
              className="w-full bg-brand-navy/5 border border-transparent rounded-lg pl-14 pr-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-24">
          <Loader2 className="animate-spin text-brand-gold" size={40} />
        </div>
      )}

      {/* Equipment Grid */}
      {!loading && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredEquipment.map((eq) => {
              const unit = equipmentLabels(eq);
              return (
              <motion.div
                key={eq.equipmentId}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-xl border border-brand-navy/5 shadow-sm hover:shadow-xl transition-all group overflow-hidden"
              >
                <div className="p-8">
                  <div className="flex justify-between items-start mb-8">
                    <div className="w-14 h-14 bg-brand-navy text-white rounded-xl flex items-center justify-center text-2xl font-serif">
                      {unit.brand ? unit.brand.charAt(0) : <AirVent size={26} />}
                    </div>
                    <span className="bg-brand-navy/5 text-brand-navy px-3 py-1 rounded-full text-xs font-semibold">
                      {[unit.typeLabel, eq.capacity].filter(Boolean).join(' • ')}
                    </span>
                  </div>

                  <h3 className="text-2xl font-serif text-brand-navy mb-1">{unit.title}</h3>
                  <p className="text-sm text-[#6B7080] mb-6">{unit.name}</p>

                  <div className="space-y-4 mb-8">
                    {eq.location && (
                      <div className="flex items-center gap-3 text-sm text-[#6B7080]">
                        <MapPin size={14} className="text-brand-gold" />
                        <span>{eq.location}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-sm text-[#6B7080]">
                      <Calendar size={14} className="text-brand-gold" />
                      <span>Last service: {formatDate(eq.lastServiceDate)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to={`/portal/equipment/${eq.equipmentId}`}
                      className="flex items-center justify-center min-h-[44px] border border-brand-navy/20 rounded-lg text-sm font-semibold text-brand-navy hover:bg-brand-navy hover:text-white transition-all"
                    >
                      View history
                    </Link>
                    <Link
                      to="/book"
                      className="flex items-center justify-center min-h-[44px] bg-brand-navy/5 rounded-lg text-sm font-semibold text-brand-navy hover:bg-brand-gold transition-all"
                    >
                      Book service
                    </Link>
                  </div>
                </div>
                <div className="h-1 bg-brand-gold scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500" />
              </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {!loading && !hasUnits && (
        <div className="text-center px-6 py-12 sm:py-20 bg-white rounded-xl border border-brand-navy/10 border-dashed">
          <AirVent size={40} className="mx-auto mb-5 text-brand-navy/40" />
          <h3 className="text-2xl font-serif text-brand-navy mb-3">No AC units yet.</h3>
          <p className="text-sm text-[#6B7080] mb-8 max-w-xs mx-auto">
            Add your AC so our technician arrives with the right parts and tools.
          </p>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-3 bg-brand-navy text-white px-8 py-3 min-h-[44px] rounded-lg text-sm font-semibold hover:bg-brand-gold transition-all"
          >
            <Plus size={16} /> Add AC unit
          </button>
        </div>
      )}

      {/* Add Equipment Slide-over */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-brand-navy/60 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="fixed top-0 right-0 h-full w-full sm:max-w-md bg-white z-[110] shadow-2xl p-6 sm:p-10 overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-8 sm:mb-12">
                <h2 className="text-2xl sm:text-3xl font-serif text-brand-navy">Add AC unit</h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close"
                  className="w-11 h-11 flex items-center justify-center text-[#6B7080] hover:text-brand-navy transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form className="space-y-8" onSubmit={handleSave}>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-brand-navy">Brand</label>
                  <select
                    required
                    aria-label="Brand"
                    value={form.brand}
                    onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                    className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors appearance-none"
                  >
                    <option value="" disabled>Select brand</option>
                    {['Samsung','Daikin', 'LG', 'Mitsubishi', 'Voltas', 'Blue Star', 'Carrier', 'Other'].map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-brand-navy">
                    Model name or number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. WindFree Pro"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-brand-navy">Type</label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                      className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors appearance-none"
                    >
                      {['Split', 'Window', 'Cassette', 'Centralized'].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-brand-navy">Capacity</label>
                    <select
                      value={form.capacity}
                      onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                      className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors appearance-none"
                    >
                      {['1.0 Ton', '1.5 Ton', '2.0 Ton', '3.0 Ton+'].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-brand-navy">
                    Installation year (optional)
                  </label>
                  <input
                    type="number"
                    placeholder="2024"
                    value={form.installYear}
                    onChange={(e) => setForm((f) => ({ ...f, installYear: e.target.value }))}
                    className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-brand-navy">
                    Room
                  </label>
                  <input
                    type="text"
                    required
                    aria-label="Room"
                    placeholder="e.g. Living Room"
                    value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                    className="w-full bg-brand-navy/5 border border-transparent rounded-lg px-6 py-4 text-sm text-brand-navy focus:outline-none focus:border-brand-gold transition-colors"
                  />
                </div>

                {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}

                <div className="pt-8">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full bg-brand-navy text-white py-4 rounded-lg text-sm font-semibold hover:bg-brand-gold hover:text-brand-navy transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <>Save AC unit <ArrowRight size={16} /></>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-12 p-6 bg-brand-gold/10 rounded-xl border border-brand-gold/20 flex gap-4">
                <Info size={20} className="text-brand-gold shrink-0" />
                <p className="text-sm text-brand-navy leading-relaxed">
                  Adding your AC allows our technicians to arrive with the correct spare parts and tools for your specific model.
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
