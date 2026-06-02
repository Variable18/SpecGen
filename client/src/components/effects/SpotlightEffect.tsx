import { useMotionTemplate, useMotionValue, motion } from 'framer-motion';
import { useEffect } from 'react';

interface SpotlightEffectProps {
  className?: string;
}

export function SpotlightEffect({ className = '' }: SpotlightEffectProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      mouseX.set(clientX);
      mouseY.set(clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  const background = useMotionTemplate`radial-gradient(circle 350px at ${mouseX}px ${mouseY}px, rgba(124, 58, 237, 0.15), transparent 80%)`;

  return (
    <motion.div
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 ${className}`}
      style={{ background }}
    />
  );
}
