import React, { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

// ── Reveal Line ─────────────────────────────────────────────────────
function RevealLine({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, margin: '-40px' });

  return (
    <div ref={ref} className="overflow-hidden">
      <motion.div
        initial={{ y: '110%', opacity: 0 }}
        animate={inView ? { y: '0%', opacity: 1 } : {}}
        transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ── Fade In ─────────────────────────────────────────────────────────
function FadeUp({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, margin: '-30px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── Animated Form Field ─────────────────────────────────────────────
function FormField({ label, id, name, type = 'text', value, onChange, error, disabled, isTextarea = false }: {
  label: string;
  id: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  error?: string;
  disabled?: boolean;
  isTextarea?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = value.length > 0;
  const isActive = focused || hasValue;

  const inputClasses = `w-full bg-transparent border-b pb-2 text-[#D7E2EA] text-lg outline-none transition-all duration-500 ${
    focused ? 'border-[#D7E2EA]' : 'border-[#D7E2EA]/20'
  }`;

  return (
    <div className="relative group pt-6" data-cursor="text">
      {/* Floating label */}
      <motion.label
        htmlFor={id}
        className="absolute left-0 pointer-events-none font-bold tracking-[0.2em] uppercase transition-colors duration-300"
        animate={{
          top: isActive ? 0 : 28,
          fontSize: isActive ? '10px' : '14px',
          color: focused ? 'rgba(215,226,234,1)' : 'rgba(215,226,234,0.4)',
        }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {label}
      </motion.label>

      {isTextarea ? (
        <textarea
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          rows={4}
          className={`${inputClasses} resize-none`}
          disabled={disabled}
        />
      ) : (
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={inputClasses}
          disabled={disabled}
        />
      )}

      {/* Animated underline */}
      <motion.div
        className="absolute bottom-0 left-0 h-[2px] bg-[#D7E2EA]"
        animate={{ width: focused ? '100%' : '0%' }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      />

      {error && (
        <motion.span
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -bottom-5 left-0 text-red-400/80 text-xs"
        >
          {error}
        </motion.span>
      )}
    </div>
  );
}

// ── Contact Section ─────────────────────────────────────────────────
export function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.message.trim()) newErrors.message = 'Message is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    setStatus('submitting');
    
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "dbfcae16-bc7c-4297-a4a1-0fc7e46b3594",
          ...formData,
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setStatus('success');
        setFormData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => setStatus('idle'), 5000);
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <section id="contact" role="region" aria-label="Contact" className="relative w-full min-h-screen bg-[#0C0C0C] text-[#D7E2EA] px-6 md:px-12 lg:px-16 pt-24 pb-12 flex flex-col justify-between overflow-hidden">
      
      {/* Animated Border */}
      <motion.div 
        initial={{ clipPath: 'inset(100% 0 0 0)' }}
        whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
        viewport={{ once: false, margin: "100px" }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 border-t-[4px] border-l-[4px] border-r-[4px] border-[#D7E2EA] rounded-t-[3rem] md:rounded-t-[4rem] pointer-events-none z-0"
      />

      {/* Glowing separator */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: false, margin: "100px" }}
        transition={{ duration: 1, delay: 0.8 }}
        className="absolute top-0 left-0 w-full h-[30px] bg-gradient-to-b from-[#D7E2EA]/10 to-transparent pointer-events-none z-0" 
      />

      {/* Background dots */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#D7E2EA 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Section Number + Title */}
      <div className="w-full relative z-20 mb-12 sm:mb-20">
        <RevealLine delay={0}>
          <span className="text-[#D7E2EA]/30 font-mono text-sm tracking-[0.3em] block mb-2">04</span>
        </RevealLine>
        <RevealLine delay={0.05}>
          <h2 className="text-[#D7E2EA] font-black uppercase text-center text-[clamp(3rem,12vw,160px)] leading-none">
            CONTACT
          </h2>
        </RevealLine>
      </div>
      
      <div className="w-full max-w-[90rem] mx-auto flex flex-col lg:flex-row gap-16 lg:gap-24 justify-between relative z-10">
        
        {/* Left Column: Typography & Info */}
        <div className="flex flex-col lg:w-1/2 max-w-2xl">
          
          {/* Interactive Headline — line reveals */}
          <div className="mb-8">
            <RevealLine delay={0.1}>
              <h3 className="font-black uppercase tracking-tighter leading-[0.9] text-[clamp(3.5rem,7vw,6rem)] text-[#D7E2EA]">
                LET'S BUILD
              </h3>
            </RevealLine>
            <RevealLine delay={0.18}>
              <h3 className="font-black uppercase tracking-tighter leading-[0.9] text-[clamp(3.5rem,7vw,6rem)] text-[#D7E2EA]">
                SOMETHING
              </h3>
            </RevealLine>
            <RevealLine delay={0.26}>
              <h3 className="font-black uppercase tracking-tighter leading-[0.9] text-[clamp(3.5rem,7vw,6rem)] text-[#D7E2EA]">
                TOGETHER.
              </h3>
            </RevealLine>
          </div>

          {/* Subheading */}
          <FadeUp delay={0.3}>
            <p className="text-[#D7E2EA]/70 font-medium leading-relaxed text-lg md:text-xl max-w-md mb-16">
              Have an idea, project, collaboration, or opportunity? I'd love to hear about it.
            </p>
          </FadeUp>

          {/* Contact Links */}
          <FadeUp delay={0.4} className="grid grid-cols-2 gap-12 max-w-md">
            <div className="flex flex-col gap-4">
              <span className="text-[#D7E2EA]/40 text-xs font-bold tracking-[0.2em] uppercase">EMAIL</span>
              <a
                href="mailto:ankitchaurasiya0841@gmail.com"
                className="group text-[#D7E2EA] text-base md:text-lg font-medium hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-[#D7E2EA] outline-none rounded-sm"
                data-cursor="button"
              >
                <span className="relative">
                  ankitchaurasiya0841<br/>@gmail.com
                  <span className="absolute -bottom-0.5 left-0 w-0 h-[1px] bg-[#D7E2EA] transition-all duration-500 group-hover:w-full" />
                </span>
              </a>
            </div>
            <div className="flex flex-col gap-4">
              <span className="text-[#D7E2EA]/40 text-xs font-bold tracking-[0.2em] uppercase">SOCIAL</span>
              <div className="flex flex-col gap-4">
                {[
                  { name: 'GitHub', href: 'https://github.com/chaurasiyaankit', icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg> },
                  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/chaurasiyaankit/', icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg> },
                  { name: 'Instagram', href: 'https://www.instagram.com/a.nnn.kk', icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg> },
                ].map(link => (
                  <a
                    key={link.name}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-3 text-[#D7E2EA] text-base font-medium hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-[#D7E2EA] outline-none rounded-sm"
                    data-cursor="button"
                  >
                    {link.icon}
                    <span className="relative">
                      {link.name}
                      <span className="absolute -bottom-0.5 left-0 w-0 h-[1px] bg-[#D7E2EA] transition-all duration-500 group-hover:w-full" />
                    </span>
                    <span className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-xs">↗</span>
                  </a>
                ))}
              </div>
            </div>
          </FadeUp>
        </div>

        {/* Right Column: Form */}
        <div className="flex flex-col lg:w-1/2 lg:pt-8">
          <FadeUp delay={0.4} className="w-full max-w-lg mx-auto lg:mx-0 lg:ml-auto">
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-10 w-full">
              
              <FormField label="Your Name" id="name" name="name" value={formData.name} onChange={handleChange} error={errors.name} disabled={status === 'submitting'} />
              <FormField label="Your Email" id="email" name="email" type="email" value={formData.email} onChange={handleChange} error={errors.email} disabled={status === 'submitting'} />
              <FormField label="Subject" id="subject" name="subject" value={formData.subject} onChange={handleChange} error={errors.subject} disabled={status === 'submitting'} />
              <FormField label="Your Message" id="message" name="message" value={formData.message} onChange={handleChange} error={errors.message} disabled={status === 'submitting'} isTextarea />

              {/* Status Messages */}
              {status === 'success' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 text-[#D7E2EA] text-sm font-bold tracking-[0.1em] uppercase"
                >
                  <span className="w-5 h-5 rounded-full border-2 border-[#D7E2EA] flex items-center justify-center text-xs">✓</span>
                  Message Sent — I'll get back to you soon.
                </motion.div>
              )}
              {status === 'error' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-sm text-sm"
                >
                  Something went wrong. Please try again or email me directly.
                </motion.div>
              )}

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={status === 'submitting' || status === 'success'}
                className="group relative self-start overflow-hidden border border-[#D7E2EA]/30 px-8 py-4 rounded-full mt-4 hover:border-[#D7E2EA] transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-[#D7E2EA] outline-none"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                data-cursor="button"
              >
                <div className="absolute inset-0 w-0 bg-[#D7E2EA] transition-all duration-[400ms] ease-out group-hover:w-full z-0" />
                <span className={`relative z-10 flex items-center gap-4 text-xs font-bold tracking-[0.2em] uppercase transition-colors duration-300 ${status === 'submitting' ? 'text-[#D7E2EA]' : 'text-[#D7E2EA] group-hover:text-[#0C0C0C]'}`}>
                  {status === 'submitting' ? 'SENDING...' : 'SEND MESSAGE'}
                  <motion.span
                    className="inline-block"
                    animate={{ x: [0, 3, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    →
                  </motion.span>
                </span>
              </motion.button>
            </form>
            
          </FadeUp>
        </div>
      </div>

      {/* Footer */}
      <FadeUp delay={0.6} className="w-full mt-32 border-t border-[#D7E2EA]/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
        <span className="text-[#D7E2EA]/40 text-xs font-bold tracking-[0.2em] uppercase">
          THANKS FOR VISITING.
        </span>
        <span className="text-[#D7E2EA]/40 text-xs font-bold tracking-[0.2em] uppercase">
          © {currentYear} ANKIT
        </span>
      </FadeUp>
      
    </section>
  );
}
