import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PremiumCTA() {
  return (
    <section
      className="
        relative
        overflow-hidden
        bg-transparent
        py-36
        md:py-48
      "
    >
      {/* HERO STYLE BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">

        {/* main spotlight */}
        <div
          className="
            absolute
            left-1/2
            top-[-20%]
            h-[1400px]
            w-[2000px]
            -translate-x-1/2
            opacity-40
          "
          style={{
            background:
              'radial-gradient(ellipse at top, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.05) 30%, rgba(255,255,255,0.02) 50%, transparent 75%)',
            filter: 'blur(140px)',
          }}
        />

        {/* center atmospheric glow */}
        <div
          className="
            absolute
            left-1/2
            top-[20%]
            h-[900px]
            w-[1200px]
            -translate-x-1/2
            opacity-20
          "
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)',
            filter: 'blur(120px)',
          }}
        />

        {/* left glow */}
        <div
          className="
            absolute
            left-[-10%]
            top-[20%]
            h-[600px]
            w-[600px]
            opacity-10
          "
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)',
            filter: 'blur(120px)',
          }}
        />

        {/* right glow */}
        <div
          className="
            absolute
            right-[-10%]
            top-[40%]
            h-[600px]
            w-[600px]
            opacity-10
          "
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)',
            filter: 'blur(120px)',
          }}
        />

        {/* terrain lines */}
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: `
              repeating-radial-gradient(
                circle at 50% 120%,
                rgba(255,255,255,0.14) 0px,
                transparent 2px,
                transparent 22px
              )
            `,
          }}
        />

        {/* grid */}
        <div
          className="absolute inset-0 opacity-[0.018]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)',
            backgroundSize: '90px 90px',
          }}
        />
      </div>

      {/* CONTENT */}
      <div className="relative z-10 mx-auto max-w-5xl px-8 text-center">

        {/* badge */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <div
            className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border border-white/[0.08]
              bg-white/[0.03]
              px-4 py-2
              backdrop-blur-xl
            "
          >
            <span className="h-2 w-2 rounded-full bg-white/70" />

            <span className="text-sm text-white/75">
              Repository Intelligence Platform
            </span>
          </div>
        </motion.div>

        {/* heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2
            className="
              text-5xl
              font-bold
              leading-[0.95]
              tracking-[-0.06em]
              text-white
              md:text-7xl
            "
          >
            Transform Complex
            <br />
            Codebases Into
            <br />
            Clear Documentation
          </h2>

          <p
            className="
              mx-auto
              mt-8
              max-w-2xl
              text-lg
              leading-relaxed
              text-white/55
            "
          >
            AI-powered repository analysis designed for developers and teams
            to accelerate SDLC workflows, architecture understanding,
            UML generation, and intelligent documentation automation.
          </p>
        </motion.div>

        {/* CTA BUTTON */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.7,
            delay: 0.1,
          }}
          viewport={{ once: true }}
          className="mt-14"
        >
          <Link
            to="/repo-validator"
            className="
              group
              relative
              inline-flex
              items-center
              gap-3
              overflow-hidden
              rounded-2xl
              border border-white/[0.10]
              bg-white
              px-10
              py-5
              text-lg
              font-semibold
              text-black
              transition-all
              duration-500
              hover:scale-[1.02]
              hover:bg-white/90
            "
          >
            {/* glow */}
            <div
              className="
                absolute
                inset-0
                opacity-0
                transition-opacity
                duration-500
                group-hover:opacity-100
              "
              style={{
                background:
                  'radial-gradient(circle at center, rgba(255,255,255,0.35), transparent 70%)',
              }}
            />

            <span className="relative z-10">
              Start Repository Analysis
            </span>

            <ArrowRight
              className="
                relative
                z-10
                h-5
                w-5
                transition-transform
                duration-300
                group-hover:translate-x-1
              "
            />
          </Link>
        </motion.div>

        {/* trust text */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{
            duration: 0.7,
            delay: 0.2,
          }}
          viewport={{ once: true }}
          className="
            mt-8
            text-sm
            text-white/35
          "
        >
          Instant analysis • AI-powered architecture extraction •
          Professional SDLC documentation
        </motion.p>
      </div>
    </section>
  );
}