import { motion } from 'framer-motion';
import React from 'react';

interface AnimatedGradientBlobProps {
  className?: string;
  delay?: number;
  duration?: number;
}

export function AnimatedGradientBlob({
  className = '',
  delay = 0,
  duration = 8,
}: AnimatedGradientBlobProps) {
  return (
    <motion.div
      className={`absolute pointer-events-none blur-3xl ${className}`}
      animate={{
        x: [0, 50, -50, 0],
        y: [0, -50, 50, 0],
        scale: [1, 1.2, 0.9, 1],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}
