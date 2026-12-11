import React, { useState } from 'react';
import { Mail, User, MapPin, Users, Send, ShieldCheck, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import newsletterAPI from '../../services/api/newsletterAPI';
import toast from 'react-hot-toast';
import { logger } from '../../utils/logger';

export default function NewsletterSubscribe() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [ageOfChildren, setAgeOfChildren] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    setIsLoading(true);

    try {
      const data = await newsletterAPI.subscribe({
        email: email.trim().toLowerCase(),
        name: name.trim(),
        city: city.trim() || undefined,
        ageOfChildren: ageOfChildren.trim() || undefined,
        source: 'footer',
        tags: ['homepage_subscriber']
      });

      if (data.success) {
        setIsSubmitted(true);
        setEmail('');
        setName('');
        setCity('');
        setAgeOfChildren('');
        toast.success('Successfully subscribed to our newsletter!');
      } else {
        setError(data.message || 'Failed to subscribe. Please try again.');
        toast.error(data.message || 'Failed to subscribe');
      }
    } catch (error: any) {
      logger.error('Newsletter subscription error:', error);
      const errorMessage = error.response?.data?.message || 'Something went wrong. Please try again later.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 },
    },
  };

  const circleVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    },
  };

  return (
    <section className="w-full bg-white py-12 sm:py-16 px-4 sm:px-6 overflow-hidden">
      <motion.div
        ref={ref}
        variants={containerVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="relative max-w-screen-xl mx-auto overflow-hidden rounded-[30px] bg-gradient-to-br from-white via-[#FAF7FF] to-[#F3ECFF] border border-[#E9DDFC] shadow-[0_20px_60px_-15px_rgba(109,40,217,0.12)] p-6 sm:p-10 lg:p-14 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-12"
      >
        {/* Ambient corner gradients */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-purple-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-pink-200/30 blur-3xl" />

        {/* Subtle decorative bottom wave */}
        <svg
          className="pointer-events-none absolute bottom-0 left-0 w-full h-24 sm:h-32 text-purple-100/60"
          viewBox="0 0 1440 160"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,96 C320,160 640,32 960,96 C1160,136 1320,120 1440,80 L1440,160 L0,160 Z"
            fill="currentColor"
          />
        </svg>

        {/* Left Content (~55% on desktop) */}
        <div className="relative z-10 w-full lg:w-[55%]">
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 mb-4 px-3.5 py-1.5 rounded-full bg-[#EDE5FF] text-[#6D28D9]"
          >
            <Mail className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="text-xs font-bold uppercase tracking-wider">Stay Updated</span>
          </motion.div>

          <motion.h2
            variants={itemVariants}
            className="text-3xl sm:text-4xl lg:text-[50px] font-extrabold text-[#0F172A] tracking-tight leading-[1.12] mb-4"
          >
            The Kidrove{' '}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-[#7E22CE] via-[#C026D3] to-[#EC4899] bg-clip-text text-transparent">
                Feed
              </span>
              {/* Playful curved underline beneath "Feed" */}
              <svg
                className="absolute -bottom-3.5 left-0 w-full h-3 text-pink-500"
                viewBox="0 0 120 12"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M2 8.5C35 2.5 85 2.5 118 8.5"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
              {/* Three small decorative pink strokes */}
              <svg
                className="pointer-events-none absolute -top-4 -right-6 w-6 h-6 text-pink-500"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M4 10L8 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M10 13L17 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M12 19L20 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
          </motion.h2>

          <motion.p
            variants={itemVariants}
            className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed mb-7 max-w-xl"
          >
            Join our family and get the latest updates and exclusive deals sent to your inbox!
          </motion.p>

          <motion.form
            variants={itemVariants}
            onSubmit={handleSubmit}
            className="flex flex-col gap-3.5 relative"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Email Input */}
              <div className="flex items-center gap-3 h-[56px] px-4 rounded-[13px] bg-white/95 border border-slate-200/90 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-200 transition-all shadow-2xs">
                <Mail className="w-4 h-4 text-purple-600 shrink-0" />
                <input
                  type="email"
                  id="homepage-newsletter-email"
                  name="homepage-newsletter-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email..."
                  className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 text-sm sm:text-[15px] text-slate-800 placeholder-slate-500"
                  disabled={isSubmitted || isLoading}
                />
              </div>

              {/* Name Input */}
              <div className="flex items-center gap-3 h-[56px] px-4 rounded-[13px] bg-white/95 border border-slate-200/90 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-200 transition-all shadow-2xs">
                <User className="w-4 h-4 text-purple-600 shrink-0" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 text-sm sm:text-[15px] text-slate-800 placeholder-slate-500"
                  disabled={isSubmitted || isLoading}
                />
              </div>

              {/* City Input */}
              <div className="flex items-center gap-3 h-[56px] px-4 rounded-[13px] bg-white/95 border border-slate-200/90 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-200 transition-all shadow-2xs">
                <MapPin className="w-4 h-4 text-purple-600 shrink-0" />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City (optional)"
                  className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 text-sm sm:text-[15px] text-slate-800 placeholder-slate-500"
                  disabled={isSubmitted || isLoading}
                />
              </div>

              {/* Age of Children Input */}
              <div className="flex items-center gap-3 h-[56px] px-4 rounded-[13px] bg-white/95 border border-slate-200/90 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-200 transition-all shadow-2xs">
                <Users className="w-4 h-4 text-purple-600 shrink-0" />
                <input
                  type="text"
                  value={ageOfChildren}
                  onChange={(e) => setAgeOfChildren(e.target.value)}
                  placeholder="Age of children (optional, e.g., 3-5)"
                  className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 text-sm sm:text-[15px] text-slate-800 placeholder-slate-500"
                  disabled={isSubmitted || isLoading}
                />
              </div>
            </div>

            {error && (
              <p className="text-red-600 text-sm font-medium">{error}</p>
            )}

            <motion.button
              type="submit"
              className="w-full h-[60px] rounded-[15px] text-white font-bold text-base sm:text-lg shadow-[0_10px_25px_-5px_rgba(192,38,211,0.45)] hover:shadow-[0_14px_30px_-5px_rgba(192,38,211,0.55)] hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer"
              style={{ background: 'linear-gradient(110deg, #EC4899, #C026D3, #7E22CE)' }}
              disabled={isSubmitted || isLoading || !email.trim() || !name.trim()}
              whileTap={{ scale: 0.99 }}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : isSubmitted ? (
                <>
                  <span>Subscribed</span>
                  <CheckCircle className="w-5 h-5" />
                </>
              ) : (
                <>
                  <span>Subscribe Now</span>
                  <Send className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </motion.form>

          <motion.div
            variants={itemVariants}
            className="flex items-start sm:items-center gap-2 text-xs sm:text-sm text-slate-500 mt-4 leading-relaxed"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 sm:mt-0" />
            <p>
              By subscribing, you agree to our{' '}
              <Link to="/privacy" className="text-[#6D28D9] font-medium underline hover:text-purple-800">
                Privacy Policy
              </Link>{' '}
              and consent to receive updates from Kidrove.
            </p>
          </motion.div>
        </div>

        {/* Right Image (~45% on desktop) */}
        <motion.div
          variants={itemVariants}
          className="relative z-10 w-full max-w-md lg:w-[45%] flex justify-center"
        >
          {/* Large purple decorative circle behind top-left */}
          <div
            className="pointer-events-none absolute -top-6 -left-4 sm:-left-6 w-28 h-28 rounded-full bg-purple-500/85 z-0"
            aria-hidden="true"
          />

          {/* Pink decorative circle behind bottom-right */}
          <div
            className="pointer-events-none absolute -bottom-5 -right-3 sm:-right-5 w-20 h-20 rounded-full bg-pink-500/85 z-0"
            aria-hidden="true"
          />

          {/* Three small yellow decorative strokes near top-right */}
          <svg
            className="pointer-events-none absolute -top-6 right-0 sm:-right-4 w-7 h-7 text-amber-400 z-0"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path d="M5 10L9 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M11 13L18 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M13 19L21 17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>

          <motion.img
            initial={{ opacity: 0, x: 50 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            src="https://images.unsplash.com/photo-1522543558187-768b6df7c25c?w=400&h=400&fit=crop&crop=center"
            alt="Newsletter"
            className="w-full h-auto relative z-10 rounded-[32px] border-[6px] border-white shadow-[0_20px_45px_-12px_rgba(126,34,206,0.28)] object-cover"
            loading="lazy"
            width="400"
            height="400"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
