import { motion } from "motion/react";
import { ShieldCheck, Clock, UserCheck, Smartphone, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";

export default function WhyCoolzo() {
  return (
    <div className="pt-32 lg:pt-28 pb-24 bg-brand-cream min-h-screen">
      <div className="container mx-auto px-6">
        <PageHeader
          eyebrow="The differentiation"
          title="Why Coolzo?"
          intro="In a market of generic services, we offer professional climate care. Here is how we redefine the standard of reliability."
        />

        {/* Differentiation Points */}
        <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto mb-32">
          {[
            { title: "Digital Portal", icon: <Smartphone className="text-brand-gold" size={32} />, desc: "Digital health reports and your entire service history are managed in our modern web portal." },
            { title: "Warranty", icon: <ShieldCheck className="text-brand-gold" size={32} />, desc: "30 days on repair and 90 days on parts. Revisits within this time are free." }
          ].map((point, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-10 rounded-xl border border-brand-navy/5 hover:border-brand-gold/30 transition-all duration-500"
            >
              <div className="mb-6">{point.icon}</div>
              <h3 className="text-xl font-serif text-brand-navy mb-4">{point.title}</h3>
              <p className="text-brand-navy/70 text-base leading-relaxed">{point.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Infographic Placeholder */}
        <div className="bg-brand-navy p-12 md:p-24 rounded-xl text-center mb-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-brand-gold/5 blur-3xl rounded-full translate-y-1/2" />
          <div className="relative z-10">
            <span className="text-brand-gold text-xs uppercase tracking-[0.4em] font-bold mb-8 block">The Experience Flow</span>
            <h2 className="text-5xl font-serif text-white mb-16">The Coolzo journey</h2>
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 md:gap-0 max-w-5xl mx-auto">
              {[
                { title: "Book", icon: <Smartphone size={32} /> },
                { title: "Assign", icon: <UserCheck size={32} /> },
                { title: "Track", icon: <Clock size={32} /> },
                { title: "Restore", icon: <ShieldCheck size={32} /> }
              ].map((step, i) => (
                <div key={i} className="flex flex-col md:flex-row items-center gap-4 md:gap-0">
                  <div className="flex flex-col items-center gap-6 group">
                    <div className="w-20 h-20 rounded-full border border-brand-gold/30 flex items-center justify-center text-brand-gold group-hover:bg-brand-gold group-hover:text-brand-navy transition-all duration-500">
                      {step.icon}
                    </div>
                    <p className="text-white font-serif text-xl">{step.title}</p>
                  </div>
                  {i < 3 && <ArrowRight size={24} className="text-brand-gold/20 hidden md:block mx-8 shrink-0" />}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h3 className="text-4xl font-serif text-brand-navy mb-12">Ready to experience the difference?</h3>
          <div className="flex flex-wrap justify-center gap-6">
            <Link to="/services" className="bg-brand-navy text-white px-10 py-5 rounded-lg text-xs uppercase tracking-[0.2em] font-bold hover:bg-brand-gold hover:text-brand-navy transition-all shadow-xl">
              Book a Service
            </Link>
            <Link to="/amc" className="border border-brand-navy/20 text-brand-navy px-10 py-5 rounded-lg text-xs uppercase tracking-[0.2em] font-bold hover:bg-brand-navy hover:text-white transition-all">
              View AMC plans
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
