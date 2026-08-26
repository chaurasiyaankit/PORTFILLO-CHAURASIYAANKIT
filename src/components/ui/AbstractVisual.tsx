import { motion } from 'framer-motion';

export function AbstractVisual() {
  return (
    <div className="relative w-full h-full min-h-[400px] md:min-h-[600px] flex items-center justify-center">
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#D7E2EA 2px, transparent 2px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)'
        }}
      />
      
      {/* Central Abstract Object */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: false }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center justify-center p-8 md:p-10 border border-[#D7E2EA]/10 bg-gradient-to-br from-[#D7E2EA]/[0.02] to-transparent backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#0C0C0C]/40" />
        <div className="relative z-20 flex flex-col items-center gap-4 text-[#D7E2EA]/70 font-mono text-xs tracking-widest select-none">
           <span className="opacity-50">┌────────────┐</span>
           <span className="text-lg font-bold text-[#D7E2EA] tracking-[0.2em] px-2">SYS.INIT</span>
           <span className="opacity-50">└────────────┘</span>
           <div className="w-px h-10 bg-gradient-to-b from-[#D7E2EA]/40 to-transparent" />
        </div>
      </motion.div>

      {/* Floating Pills */}
      <motion.div 
        animate={{ y: [0, -15, 0] }} 
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[20%] left-[5%] md:left-[10%] px-3 py-1.5 rounded-full border border-[#D7E2EA]/10 bg-[#0C0C0C]/80 backdrop-blur-md text-[10px] font-medium tracking-wider text-[#D7E2EA] shadow-xl"
      >
        + AI / ML
      </motion.div>
      
      <motion.div 
        animate={{ y: [0, 20, 0] }} 
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-[25%] left-[10%] md:left-[5%] px-3 py-1.5 rounded-full border border-[#D7E2EA]/10 bg-[#0C0C0C]/80 backdrop-blur-md text-[10px] font-medium tracking-wider text-[#D7E2EA] shadow-xl"
      >
        + WEB DEV
      </motion.div>

      <motion.div 
        animate={{ y: [0, -20, 0] }} 
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-[30%] right-[5%] md:right-[10%] px-3 py-1.5 rounded-full border border-[#D7E2EA]/10 bg-[#0C0C0C]/80 backdrop-blur-md text-[10px] font-medium tracking-wider text-[#D7E2EA] shadow-xl"
      >
        + AUTOMATION
      </motion.div>

      <motion.div 
        animate={{ y: [0, 15, 0] }} 
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        className="absolute bottom-[30%] right-[10%] md:right-[5%] px-3 py-1.5 rounded-full border border-[#D7E2EA]/10 bg-[#0C0C0C]/80 backdrop-blur-md text-[10px] font-medium tracking-wider text-[#D7E2EA] shadow-xl"
      >
        + SOFTWARE
      </motion.div>
    </div>
  );
}
