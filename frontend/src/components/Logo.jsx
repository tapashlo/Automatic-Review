import React from 'react';
import { motion } from 'framer-motion';

export default function Logo({ size = 'md', animated = false }) {
  const sizes = {
    sm: { container: 'w-24 h-8', text: 'text-xl' },
    md: { container: 'w-32 h-10', text: 'text-2xl' },
    lg: { container: 'w-48 h-16', text: 'text-4xl' },
    xl: { container: 'w-64 h-20', text: 'text-5xl' },
  };

  const { container, text } = sizes[size];

  const logoVariants = {
    initial: { scale: 0.8, opacity: 0 },
    animate: {
      scale: 1,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 260,
        damping: 20
      }
    }
  };

  const LogoContent = () => (
    <div className={`flex items-center ${container}`}>
      {/* Lightning bolt icon */}
      <svg
        className="h-full w-auto mr-2"
        viewBox="0 0 40 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="zippyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#8B5CF6', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#3B82F6', stopOpacity: 1 }} />
          </linearGradient>
        </defs>
        <path
          d="M22 2 L8 25 L18 25 L14 48 L32 20 L22 20 L28 2 Z"
          fill="url(#zippyGradient)"
          strokeWidth="2"
          stroke="url(#zippyGradient)"
          strokeLinejoin="round"
        />
        {/* Inner highlight for depth */}
        <path
          d="M22 2 L8 25 L18 25 L14 48"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* ZIPPY text */}
      <span className={`${text} font-display font-bold text-gradient`}>
        ZIPPY
      </span>
    </div>
  );

  if (animated) {
    return (
      <motion.div
        variants={logoVariants}
        initial="initial"
        animate="animate"
      >
        <LogoContent />
      </motion.div>
    );
  }

  return <LogoContent />;
}
