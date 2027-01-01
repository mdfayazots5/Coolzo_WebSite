import { motion } from "motion/react";
import { ShieldCheck, Clock, Gem, Award } from "lucide-react";
import Container from "../components/Container";
import PageHeader from "../components/PageHeader";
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
    <div className="pt-32 lg:pt-28 pb-20 bg-brand-cream min-h-screen overflow-x-clip">
      <Container>
        <PageHeader eyebrow="Our heritage" title="Crafting the perfect atmosphere" />

        {/* Story */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center mb-16 lg:mb-24">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
            <p className="text-brand-navy/80 text-base lg:text-lg leading-relaxed mb-6">
              Founded in 2018, Coolzo was born from a simple observation: while air conditioning is a necessity in modern living, the service industry surrounding it remained stuck in the past.
            </p>
            <p className="text-brand-navy/80 text-base lg:text-lg leading-relaxed">
              We set out to bridge the gap between architectural excellence and technical maintenance. Today, Coolzo is the trusted climate partner for Hyderabad's most modern homes, offices, and private residences.
            </p>
          </motion.div>
          <div className="relative">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-brand-gold/10 rounded-full blur-3xl" />
            <SnapshotImage
              slotKey="about.hero"
              fallbackSrc="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop"
              alt="Coolzo Office"
              className="rounded-xl shadow-2xl relative z-10 w-full grayscale hover:grayscale-0 transition-all duration-1000"
            />
          </div>
        </div>

        {/* Credentials */}
        {credentials.length > 0 && (
          <div className="mb-16 lg:mb-24">
            <div className="text-center mb-10">
              <span className="text-brand-gold-deep text-xs uppercase tracking-[0.2em] font-bold mb-3 block">Our credentials</span>
              <h2 className="font-serif text-brand-navy">Authorized quality</h2>
            </div>
            <div className="flex flex-wrap justify-center gap-10 text-center">
              {credentials.map((item, i) => {
                const Icon = CREDENTIAL_ICONS[i % CREDENTIAL_ICONS.length];
                return (
                  <div key={item.number} className="w-full sm:w-56">
                    <Icon className="text-brand-gold mx-auto mb-4" size={32} />
                    <h3 className="!text-xl font-serif text-brand-navy mb-2">{item.title}</h3>
                    <p className="text-brand-navy/70 text-base leading-relaxed max-w-[260px] mx-auto">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Promise */}
        <div className="bg-brand-navy p-7 sm:p-12 lg:p-20 rounded-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-brand-gold/5 -skew-y-6 translate-y-1/2" />
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <span className="text-brand-gold text-xs uppercase tracking-[0.2em] font-bold mb-5 block">The Coolzo promise</span>
            <h2 className="!text-2xl sm:!text-4xl font-serif text-white mb-6 leading-snug">
              "We promise to treat your home with professional care, and your time as our highest priority."
            </h2>
            <div className="w-20 h-px bg-brand-gold mx-auto mb-6" />
            <p className="text-white/75 text-base">The founding principles of Coolzo</p>
          </div>
        </div>

        {/* Team */}
        {leaders.length > 0 && (
          <div className="mt-16 lg:mt-24">
            <div className="text-center mb-10">
              <span className="text-brand-gold-deep text-xs uppercase tracking-[0.2em] font-bold mb-3 block">Leadership</span>
              <h2 className="font-serif text-brand-navy">The visionaries</h2>
            </div>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-12">
              {leaders.map((person, i) => {
                const photo = getImage(`about.leader${person.number}`);
                return (
                  <motion.div
                    key={person.number}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="group w-full sm:w-72 lg:w-80 flex items-center gap-4 sm:block"
                  >
                    <div className="w-20 h-24 shrink-0 sm:w-full sm:h-auto sm:aspect-[4/5] overflow-hidden rounded-xl sm:mb-5 grayscale hover:grayscale-0 transition-all duration-700 bg-brand-navy/5 flex items-center justify-center">
                      {photo?.url ? (
                        <img src={photo.url} alt={person.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      ) : (
                        <span aria-hidden="true" className="text-4xl sm:text-6xl font-serif text-brand-navy/30">{person.title.charAt(0)}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="!text-xl font-serif text-brand-navy mb-1">{person.title}</h3>
                      <p className="text-brand-gold-deep text-sm">{person.text}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
