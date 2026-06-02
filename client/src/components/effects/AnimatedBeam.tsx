import { motion, SVGMotionProps } from 'framer-motion';

interface AnimatedBeamProps {
  from: { x: number; y: number };
  to: { x: number; y: number };
  duration?: number;
  delay?: number;
}

export function AnimatedBeam({
  from,
  to,
  duration = 2,
  delay = 0,
}: AnimatedBeamProps) {
  const distance = Math.sqrt(Math.pow(to.x - from.x, 2) + Math.pow(to.y - from.y, 2));
  const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;

  return (
    <svg
      className="absolute pointer-events-none"
      style={{
        left: from.x,
        top: from.y,
        width: distance,
        height: 2,
        overflow: 'visible',
      }}
      viewBox={`0 0 ${distance} 2`}
      preserveAspectRatio="none"
    >
      <motion.line
        x1="0"
        y1="1"
        x2={distance}
        y2="1"
        stroke="url(#gradient)"
        strokeWidth="2"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration, delay, ease: 'easeInOut' }}
      />
      <defs>
        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(124, 58, 237, 0.5)" />
          <stop offset="100%" stopColor="rgba(6, 182, 212, 0.5)" />
        </linearGradient>
      </defs>
    </svg>
  );
}
