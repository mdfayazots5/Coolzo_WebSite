import { motion } from "motion/react";
import { ShieldCheck, Clock, Gem, Award } from "lucide-react";
import SnapshotImage from "../components/SnapshotImage";
import { useContent } from "../contexts/ContentContext";

// Leaders and credentials are CMS content: blocks "about.leader.N" / "about.credential.N"
// (title = name, text = role or description) and image slot "about.leaderN" for the photo.
// Nothing is shown until it is published.
const SLOT_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8];
const CREDENTIAL_ICONS = [Award, ShieldCheck, Gem, Clock];

export default function About() {
  const { getBlock, getImage } = useContent();
  const published = (prefix: string) =>
    SLOT_NUMBERS.flatMap((number) => {
      const block = getBlock(`${prefix}.${number}`);
      return block?.title?.trim() ? [{ number, title: block.title.trim(), text: block.content?.trim() ?? "" }] : [];
    });
  const credentials = published("about.credential");
  const leaders = published("about.leader");

  return (
    <div className="pt-32 pb-24 bg-brand-cream min-h-screen overflow-x-clip">
      <div className="container mx-auto px-6">
        {/* Story */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-16 lg:mb-32">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span className="text-brand-gold-deep text-[10px] uppercase tracking-[0.4em] font-bold mb-4 block">Our Heritage</span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif text-brand-navy mb-8 leading-tight">Crafting the <br />Perfect Atmosphere.</h1>
            <p className="text-brand-navy/60 text-lg font-light leading-relaxed mb-8">
              Founded in 2018, Coolzo was born from a simple observation: while air conditioning is a necessity in modern living, the service industry surrounding it remained stuck in the past.
            </p>
            <p className="text-brand-navy/60 text-lg font-light leading-relaxed mb-12">
              We set out to bridge the gap between architectural excellence and technical maintenance. Today, Coolzo is the trusted climate partner for Hyderabad's most modern homes, offices, and private residences.
            </p>
          </motion.div>
          <div className="relative">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-brand-gold/10 rounded-full blur-3xl" />
            <SnapshotImage
              slotKey="about.hero"
              fallbackSrc="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop"
              alt="Coolzo Office"
              className="rounded-sm shadow-2xl relative z-10 grayscale hover:grayscale-0 transition-all duration-1000"
            />
          </div>
        </div>

        {/* Credentials */}
        {credentials.length > 0 && (
          <div className="mb-32">
            <div className="text-center mb-20">
              <span className="text-brand-gold-deep text-[10px] uppercase tracking-[0.4em] font-bold mb-4 block">Our Credentials</span>
              <h2 className="text-4xl font-serif text-brand-navy">Authorized Quality.</h2>
            </div>
            <div className="flex flex-wrap justify-center gap-12 text-center">
              {credentials.map((item, i) => {
                const Icon = CREDENTIAL_ICONS[i % CREDENTIAL_ICONS.length];
                return (
                  <div key={item.number} className="group w-full sm:w-52">
                    <div className="group-hover:scale-110 transition-transform duration-500">
                      <Icon className="text-brand-gold mx-auto mb-6" size={32} />
                    </div>
                    <h4 className="text-lg font-serif text-brand-navy mb-3">{item.title}</h4>
                    <p className="text-brand-navy/40 text-xs leading-relaxed max-w-[200px] mx-auto">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Promise */}
        <div className="bg-brand-navy p-12 md:p-24 rounded-xl relative overflow-hidden mb-32">
          <div className="absolute top-0 left-0 w-full h-full bg-brand-gold/5 -skew-y-6 translate-y-1/2" />
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <span className="text-brand-gold text-[10px] uppercase tracking-[0.4em] font-bold mb-8 block">The Coolzo Promise</span>
            <h2 className="text-5xl font-serif text-white mb-12 leading-tight">
              "We promise to treat your home with professional care, and your time as our highest priority."
            </h2>
            <div className="w-20 h-px bg-brand-gold mx-auto mb-12" />
            <p className="text-white/40 text-sm uppercase tracking-[0.3em] font-bold">The Founding Principles of Coolzo</p>
          </div>
        </div>

        {/* Team */}
        {leaders.length > 0 && (
          <div>
            <div className="text-center mb-20">
              <span className="text-brand-gold-deep text-[10px] uppercase tracking-[0.4em] font-bold mb-4 block">Leadership</span>
              <h2 className="text-4xl font-serif text-brand-navy">The Visionaries.</h2>
            </div>
            <div className="flex flex-wrap justify-center gap-12">
              {leaders.map((person, i) => {
                const photo = getImage(`about.leader${person.number}`);
                return (
                  <motion.div
                    key={person.number}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="group w-full sm:w-72 lg:w-80"
                  >
                    <div className="aspect-[4/5] overflow-hidden rounded-xl mb-6 grayscale hover:grayscale-0 transition-all duration-700 bg-brand-navy/5 flex items-center justify-center">
                      {photo?.url ? (
                        <img src={photo.url} alt={person.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      ) : (
                        <span aria-hidden="true" className="text-6xl font-serif text-brand-navy/30">{person.title.charAt(0)}</span>
                      )}
                    </div>
                    <h4 className="text-xl font-serif text-brand-navy mb-1">{person.title}</h4>
                    <p className="text-brand-gold-deep text-[10px] uppercase tracking-widest font-bold">{person.text}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
