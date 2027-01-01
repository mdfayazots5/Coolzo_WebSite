/** PageHeader — the one header pattern for public inner pages: eyebrow, heading, one plain intro. */
interface PageHeaderProps {
  eyebrow: string;
  title: string;
  intro?: string;
}

export default function PageHeader({ eyebrow, title, intro }: PageHeaderProps) {
  return (
    <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
      <span className="text-brand-gold-deep text-xs uppercase tracking-[0.2em] font-bold mb-3 block">{eyebrow}</span>
      <h1 className="font-serif text-brand-navy mb-4">{title}</h1>
      {intro && <p className="text-brand-navy/70 text-base md:text-lg leading-relaxed">{intro}</p>}
    </div>
  );
}
