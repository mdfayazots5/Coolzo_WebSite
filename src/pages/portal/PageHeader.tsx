import type { ReactNode } from "react";

/** Shared title block for portal pages; `children` are the page's actions. */
export default function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-8 sm:mb-12">
      <div>
        <h1 className="text-3xl sm:text-4xl font-serif text-brand-navy mb-2">{title}</h1>
        <p className="text-sm text-[#6B7080]">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
