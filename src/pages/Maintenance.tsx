import { motion } from "motion/react";
import { Settings, Phone } from "lucide-react";
import { useOfficePhone } from "../hooks/useOfficePhone";

export default function Maintenance() {
  const office = useOfficePhone();

  return (
    <div className="min-h-screen bg-brand-navy flex items-center justify-center p-6 overflow-hidden relative">
      {/* Animated Background Elements */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-gold/5 skew-x-12 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-white/5 -skew-x-12 -translate-x-1/4" />
      
      <div className="max-w-3xl w-full text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-12 relative">
            <Settings size={48} className="text-brand-gold animate-spin-slow" />
            <motion.div 
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute inset-0 bg-brand-gold/20 rounded-full blur-xl"
            />
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-8xl font-serif text-white mb-8">Enhancing Experience.</h1>
          <h2 className="text-2xl font-serif text-brand-gold mb-12 italic">Our digital platform is undergoing scheduled maintenance.</h2>
          
          <p className="text-white/70 text-lg mb-16 leading-relaxed max-w-xl mx-auto">
            We are currently enhancing our platform to serve you better. We expect to be back online shortly. Thank you for your patience.
          </p>

          <div className="max-w-xs mx-auto p-8 bg-white/5 border border-white/10 rounded-xl">
            <Phone size={24} className="text-brand-gold mx-auto mb-4" />
            <p className="text-xs uppercase tracking-widest font-bold text-white/70 mb-1">Urgent? Call us</p>
            <a href={office.tel} className="inline-block py-2 text-lg font-serif text-white underline underline-offset-4">{office.phone}</a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
