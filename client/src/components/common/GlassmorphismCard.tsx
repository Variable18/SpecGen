import { motion } from 'framer-motion';
import React from 'react';

interface GlassmorphismCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  borderGradient?: boolean;
  delay?: number;
  onClick?: () => void;
}

export function GlassmorphismCard({
  children,
  className = '',
  hoverEffect = true,
  borderGradient = false,
  delay = 0,
  onClick,
}: GlassmorphismCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      viewport={{ once: true }}
      whileHover={
        hoverEffect
          ? { y: -5, boxShadow: '0 20px 60px rgba(124, 58, 237, 0.3)' }
          : undefined
      }
      onClick={onClick}
      className={`
        relative rounded-2xl backdrop-blur-xl border border-white/10 
        bg-gradient-to-br from-white/5 to-white/[0.02]
        p-6 hover:border-white/20 transition-all duration-300
        ${className}
        ${hoverEffect ? 'cursor-pointer' : ''}
      `}
    >
      {borderGradient && (
        <div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(6, 182, 212, 0.1))',
            opacity: 0,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
