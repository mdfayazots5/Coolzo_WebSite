import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, ArrowRight, X, Loader2 } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { CatalogService } from "../services/catalogService";
import type { ServiceLookupResponse, ServiceCategoryLookupResponse } from "../types/catalog";
import { useAuth } from "../contexts/AuthContext";
import { useContent } from "../contexts/ContentContext";
import Container from "../components/Container";
import Grid from "../components/Grid";
import PageHeader from "../components/PageHeader";
import SnapshotImage from "../components/SnapshotImage";

const STATIC_CATEGORY_ALL: { serviceCategoryId: number; categoryName: string } = {
  serviceCategoryId: 0,
  categoryName: "All Services",
};

export default function Services() {
  const { user } = useAuth();
  const { getBlock } = useContent();
  const serviceIntro = getBlock("service-content.general-service");
  const bookingPath = user ? "/portal/book" : "/book";
  const [searchParams] = useSearchParams();
  // Deep-link filter: ?cat=<id> (e.g. from a Home catalog card) or ?cat=<name slug> (e.g. footer
  // Expertise links). Resolved to a real category id once the catalog loads.
  const catParam = searchParams.get("cat");
  const [activeCategory, setActiveCategory] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [services, setServices] = useState<ServiceLookupResponse[]>([]);
  const [categories, setCategories] = useState<ServiceCategoryLookupResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      CatalogService.getServices(),
      CatalogService.getServiceCategories(),
    ]).then(([svcResult, catResult]) => {
      if (svcResult.status === "fulfilled") setServices(svcResult.value ?? []);
      if (catResult.status === "fulfilled") setCategories(catResult.value ?? []);
    }).finally(() => setLoading(false));
  }, []);

  // Apply the ?cat= deep link once categories are available. Numeric → match by id; otherwise treat
  // it as a name slug and match the first category whose name contains it (case-insensitive).
  useEffect(() => {
    if (!catParam || categories.length === 0) return;
    const numeric = Number(catParam);
    let resolvedId: number | undefined;
    if (Number.isFinite(numeric) && numeric > 0) {
      resolvedId = categories.find((c) => c.serviceCategoryId === numeric)?.serviceCategoryId;
    }
    if (resolvedId == null) {
      const slug = catParam.toLowerCase();
      resolvedId = categories.find((c) => (c.categoryName ?? "").toLowerCase().includes(slug))?.serviceCategoryId;
    }
    if (resolvedId != null) setActiveCategory(resolvedId);
  }, [catParam, categories]);

  // Annual plans are not "booked" like a visit: their button leads to the AMC plans page.
  const amcCategoryIds = useMemo(
    () => new Set(categories.filter((c) => /amc|maint/i.test(c.categoryName)).map((c) => c.serviceCategoryId)),
    [categories],
  );

  const filteredServices = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return services.filter((service) => {
      const matchesCategory = activeCategory === 0 || service.serviceCategoryId === activeCategory;
      const matchesSearch =
        service.serviceName.toLowerCase().includes(q) ||
        (service.summary ?? "").toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, services]);

  return (
    <div className="pt-32 lg:pt-28 pb-20 bg-brand-cream min-h-screen">
      <Container>
        <PageHeader
          eyebrow="Service catalog"
          title={serviceIntro?.title?.trim() || "All AC services"}
          intro={serviceIntro?.content?.trim() || "Choose a service and book a visit."}
        />

        {/* Banner (CMS image: services.banner). Hidden on phones so the list starts sooner. */}
        <div className="hidden md:block mb-8 overflow-hidden rounded-2xl shadow-lg">
          <SnapshotImage
            slotKey="services.banner"
            fallbackSrc="https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=2070&auto=format&fit=crop"
            alt="Coolzo services"
            className="w-full aspect-[16/4] object-cover"
            loading="eager"
          />
        </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-brand-gold" size={36} />
            <p className="text-sm font-bold text-brand-navy/70">Loading services…</p>
          </div>
        ) : (
          <>
            {/* Search & filter bar */}
            <div className="lg:sticky lg:top-[68px] z-30 bg-brand-cream/95 backdrop-blur-md py-4 border-y border-brand-navy/10 mb-6 sm:mb-8">
              <div className="flex flex-col lg:flex-row gap-4 justify-between lg:items-center">
                <div className="flex flex-wrap gap-2">
                  {[STATIC_CATEGORY_ALL, ...categories].map((cat) => (
                    <button
                      key={cat.serviceCategoryId}
                      type="button"
                      aria-pressed={activeCategory === cat.serviceCategoryId}
                      onClick={() => setActiveCategory(cat.serviceCategoryId)}
                      className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all duration-300 min-h-[44px] ${
                        activeCategory === cat.serviceCategoryId
                          ? "bg-brand-navy text-white shadow-md"
                          : "bg-white text-brand-navy/80 hover:text-brand-navy border border-brand-navy/15"
                      }`}
                    >
                      {cat.categoryName}
                    </button>
                  ))}
                </div>
                <div className="relative w-full lg:w-80 shrink-0">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-navy/60" size={18} aria-hidden="true" />
                  <label htmlFor="service-search" className="sr-only">Search services</label>
                  <input
                    id="service-search"
                    type="text"
                    placeholder="Search services…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-brand-navy/20 rounded-lg py-3 pl-12 pr-12 text-base focus:outline-none focus:border-brand-gold focus-visible:ring-2 focus-visible:ring-brand-gold/60 transition-colors min-h-[44px]"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-navy/60 hover:text-brand-navy min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Grid or empty state */}
            {filteredServices.length > 0 ? (
              <Grid cols={4}>
                <AnimatePresence mode="popLayout">
                  {filteredServices.map((service, i) => {
                    const isPlan = amcCategoryIds.has(service.serviceCategoryId);
                    return (
                      <motion.div
                        key={service.serviceId}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.3) }}
                        className="bg-white p-3 sm:p-6 rounded-xl border border-brand-navy/10 hover:border-brand-gold/30 transition-all duration-300 group flex flex-row items-center gap-3 sm:flex-col sm:items-stretch sm:gap-0 h-full shadow-sm hover:shadow-xl"
                      >
                        {service.imageUrl ? (
                          <img
                            src={service.imageUrl}
                            alt=""
                            className="w-16 h-16 shrink-0 sm:w-full sm:h-auto sm:aspect-[16/9] object-cover rounded-lg sm:mb-5"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                          />
                        ) : null}
                        <div className="min-w-0 flex-1 sm:flex sm:flex-col">
                          <h2 className="!text-base sm:!text-lg font-serif text-brand-navy mb-1 sm:mb-2">
                            <Link to={`/services/${service.serviceId}`} className="hover:text-brand-gold-deep">{service.serviceName}</Link>
                          </h2>
                          <p className="font-serif text-brand-navy text-lg sm:text-xl sm:mb-3">
                            {service.basePrice != null ? (
                              <>
                                <span className="font-sans text-brand-navy/70 text-xs uppercase tracking-widest font-bold align-middle mr-1.5">From</span>
                                ₹{service.basePrice.toLocaleString("en-IN")}
                              </>
                            ) : (
                              <span className="font-sans text-sm text-brand-navy/70">On inspection</span>
                            )}
                          </p>
                          <p className="hidden sm:block text-brand-navy/70 text-base leading-relaxed mb-5 flex-grow line-clamp-3">
                            {service.summary ?? "Professional AC service by certified technicians."}
                          </p>
                          <Link
                            to={`/services/${service.serviceId}`}
                            className="hidden sm:flex text-xs uppercase tracking-widest font-bold text-brand-navy hover:text-brand-gold-deep transition-colors items-center gap-2 min-h-[44px] mb-2"
                          >
                            Learn more <ArrowRight size={12} />
                          </Link>
                        </div>
                        <Link
                          to={isPlan ? "/amc" : bookingPath}
                          state={isPlan ? undefined : { serviceId: service.serviceId }}
                          className="shrink-0 bg-brand-navy text-white text-center px-4 sm:py-3 rounded-lg text-xs uppercase tracking-widest font-bold hover:bg-brand-gold hover:text-brand-navy transition-all min-h-[44px] flex items-center justify-center"
                        >
                          {isPlan ? "View plans" : "Book"}
                        </Link>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </Grid>
            ) : (
              <div className="py-24 text-center">
                <div className="w-20 h-20 bg-brand-navy/5 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search size={30} className="text-brand-navy/30" />
                </div>
                <h3 className="text-2xl font-serif text-brand-navy mb-3">No services found</h3>
                <p className="text-brand-navy/70 max-w-sm mx-auto text-base">
                  {services.length === 0
                    ? "Our service list is being updated. Please check back shortly or WhatsApp us to book."
                    : "Nothing matches your search or filter. Try adjusting your criteria."}
                </p>
                {services.length > 0 && (
                  <button
                    type="button"
                    onClick={() => { setActiveCategory(0); setSearchQuery(""); }}
                    className="mt-6 text-brand-gold-deep text-xs uppercase tracking-widest font-bold hover:text-brand-navy transition-colors min-h-[44px]"
                  >
                    Reset all filters
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </Container>
    </div>
  );
}
