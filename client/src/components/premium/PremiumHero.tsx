import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PremiumHero() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: 'easeOut',
      },
    },
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#020202]">
      {/* ========================================================= */}
      {/* GLOBAL CINEMATIC BACKGROUND SYSTEM */}
      {/* ========================================================= */}

      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {/* TOP GLOBAL LIGHT */}
        <div
          className="
            absolute
            top-[-30%]
            left-1/2
            h-[1400px]
            w-[1800px]
            -translate-x-1/2
            opacity-90
          "
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 30%, rgba(255,255,255,0.03) 45%, transparent 75%)',
            filter: 'blur(120px)',
          }}
        />

        {/* LEFT LIGHT BEAM */}
        <div
          className="
            absolute
            top-[-10%]
            left-[5%]
            h-[1000px]
            w-[400px]
            rotate-[-25deg]
            opacity-40
          "
          style={{
            background:
              'linear-gradient(to bottom, rgba(255,255,255,0.12), transparent)',
            filter: 'blur(100px)',
          }}
        />

        {/* RIGHT LIGHT BEAM */}
        <div
          className="
            absolute
            top-[-10%]
            right-[5%]
            h-[1000px]
            w-[400px]
            rotate-[25deg]
            opacity-40
          "
          style={{
            background:
              'linear-gradient(to bottom, rgba(255,255,255,0.12), transparent)',
            filter: 'blur(100px)',
          }}
        />

        {/* CENTER HAZE */}
        <div
          className="
            absolute
            inset-0
            opacity-60
          "
          style={{
            background:
              'radial-gradient(circle at 50% 10%, rgba(255,255,255,0.12), transparent 50%)',
            filter: 'blur(80px)',
          }}
        />

        {/* BOTTOM LIGHT */}
        <div
          className="
            absolute
            bottom-[-20%]
            left-1/2
            h-[700px]
            w-[1200px]
            -translate-x-1/2
            opacity-40
          "
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)',
            filter: 'blur(140px)',
          }}
        />

        {/* ========================================================= */}
        {/* TERRAIN SYSTEM */}
        {/* ========================================================= */}

        <div className="absolute bottom-[-10%] left-0 w-full opacity-[0.28]">
          <svg
            viewBox="0 0 1440 900"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto"
            preserveAspectRatio="none"
          >
            {Array.from({ length: 42 }).map((_, i) => (
              <motion.path
                key={i}
                d={`
                  M -200 ${320 + i * 22}
                  C 150 ${180 + i * 12},
                    450 ${420 + i * 10},
                    720 ${320 + i * 18}
                  C 980 ${240 + i * 10},
                    1220 ${400 + i * 12},
                    1700 ${280 + i * 18}
                `}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1.1"
                fill="transparent"
                initial={{ x: 0 }}
                animate={{
                  x: [0, -20, 0],
                }}
                transition={{
                  duration: 14 + i * 0.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </svg>
        </div>

        {/* SECOND TERRAIN LAYER */}
        <div className="absolute bottom-[-18%] left-0 w-full opacity-[0.18]">
          <svg
            viewBox="0 0 1440 900"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto"
            preserveAspectRatio="none"
          >
            {Array.from({ length: 35 }).map((_, i) => (
              <motion.path
                key={i}
                d={`
                  M -200 ${450 + i * 26}
                  C 120 ${340 + i * 12},
                    420 ${580 + i * 12},
                    760 ${420 + i * 16}
                  C 980 ${300 + i * 12},
                    1220 ${520 + i * 14},
                    1700 ${420 + i * 18}
                `}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
                fill="transparent"
                initial={{ x: 0 }}
                animate={{
                  x: [0, 20, 0],
                }}
                transition={{
                  duration: 18 + i * 0.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </svg>
        </div>

        {/* SUBTLE GRID */}
        <div
          className="absolute inset-0 opacity-[0.018]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)',
            backgroundSize: '70px 70px',
          }}
        />

        {/* DARK FADE */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(2,2,2,0.92)_100%)]" />
      </div>

      {/* ========================================================= */}
      {/* CONTENT */}
      {/* ========================================================= */}

      <div className="relative z-10">
        {/* HERO */}
        <section className="relative pt-36 pb-10">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-8 lg:grid-cols-2 lg:px-14">
            {/* LEFT */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="max-w-2xl space-y-5"
            >
              {/* badge */}
              <motion.div variants={itemVariants}>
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
                  <Sparkles className="h-4 w-4 text-white/80" />

                  <span className="text-sm text-white/80">
                    AI-Powered Repository Intelligence
                  </span>
                </div>
              </motion.div>

              {/* title */}
              <motion.div
                variants={itemVariants}
                className="space-y-1"
              >
                <h1
                  className="
                    text-6xl
                    font-bold
                    leading-[0.95]
                    tracking-[-0.07em]
                    text-white
                    lg:text-8xl
                  "
                >
                  Generate
                </h1>

                <h1
                  className="
                    text-6xl
                    font-bold
                    leading-[0.95]
                    tracking-[-0.07em]
                    text-white
                    lg:text-8xl
                  "
                >
                  Complete
                </h1>

                <h1
                  className="
                    text-6xl
                    font-bold
                    leading-[0.95]
                    tracking-[-0.07em]
                    text-white/95
                    lg:text-8xl
                  "
                >
                  SDLC Docs
                </h1>

                <h2
                  className="
                    pt-4
                    text-3xl
                    font-semibold
                    tracking-[-0.05em]
                    text-white/65
                    lg:text-4xl
                  "
                >
                  from Any Repository
                </h2>
              </motion.div>

              {/* description */}
              <motion.p
                variants={itemVariants}
                className="
                  max-w-xl
                  text-lg
                  leading-relaxed
                  text-white/55
                "
              >
                AI-powered repository intelligence platform that analyzes
                codebases, extracts architecture, generates UML diagrams,
                and creates professional software documentation instantly.
              </motion.p>

              {/* buttons */}
              <motion.div
                variants={itemVariants}
                className="flex flex-col gap-4 sm:flex-row"
              >
                <Link
                  to="/repo-validator"
                  className="
                    group
                    flex
                    items-center
                    justify-center
                    gap-3
                    rounded-xl
                    border border-white/[0.08]
                    bg-white
                    px-8 py-4
                    text-base
                    font-semibold
                    text-black
                    transition-all
                    duration-300
                    hover:bg-white/90
                  "
                >
                  Analyze Repository

                  <ArrowRight
                    className="
                      h-5
                      w-5
                      transition-transform
                      duration-300
                      group-hover:translate-x-1
                    "
                  />
                </Link>

                <a
                  href="#workflow"
                  className="
                    rounded-xl
                    border border-white/[0.08]
                    bg-white/[0.03]
                    px-8 py-4
                    text-center
                    text-base
                    font-semibold
                    text-white
                    backdrop-blur-xl
                    transition-all
                    duration-300
                    hover:bg-white/[0.05]
                  "
                >
                  View Demo
                </a>
              </motion.div>
            </motion.div>

            {/* RIGHT TERMINAL */}
            <motion.div
              animate={{
                y: [0, -8, 0],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="relative mx-auto w-full max-w-[620px]"
            >
              {/* glow */}
              <div className="absolute inset-0 -z-10">
                <div
                  className="
                    absolute
                    left-1/2
                    top-1/2
                    h-[800px]
                    w-[800px]
                    -translate-x-1/2
                    -translate-y-1/2
                    rounded-full
                    opacity-70
                  "
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.06) 30%, rgba(255,255,255,0.03) 50%, transparent 75%)',
                    filter: 'blur(140px)',
                  }}
                />
              </div>

              {/* panel */}
              <div
                className="
                  relative
                  overflow-hidden
                  rounded-[32px]
                  border border-white/[0.08]
                  bg-[rgba(255,255,255,0.03)]
                  backdrop-blur-3xl
                  shadow-[0_8px_80px_rgba(0,0,0,0.8)]
                "
              >
                {/* reflection */}
                <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.05),transparent_40%)]" />

                <div className="relative z-10 p-10">
                  {/* controls */}
                  <div className="mb-10 flex items-center gap-3">
                    <div className="h-4 w-4 rounded-full bg-red-500/80" />
                    <div className="h-4 w-4 rounded-full bg-yellow-500/80" />
                    <div className="h-4 w-4 rounded-full bg-green-500/80" />
                  </div>

                  {/* terminal content */}
                  <div className="space-y-6 font-mono text-[15px]">
                    <div className="text-white">
                      $ specgen analyze &lt;repo_url&gt;
                    </div>

                    {[
                      'Scanning repository...',
                      'Parsing architecture...',
                      'Extracting dependencies...',
                      'Generating UML diagrams...',
                    ].map((line, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: 0.6 + idx * 0.15,
                        }}
                        className="text-white/40"
                      >
                        → {line}
                      </motion.div>
                    ))}

                    {/* divider */}
                    <div className="border-t border-white/[0.06] pt-8">
                      <div className="space-y-6">
                        {[
                          'Architecture',
                          'Dependencies',
                          'Documentation',
                        ].map((label, idx) => (
                          <div key={idx}>
                            <div className="mb-2 text-xs text-white/25">
                              {label}
                            </div>

                            <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/[0.05]">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: '100%' }}
                                transition={{
                                  delay: 1 + idx * 0.2,
                                  duration: 1,
                                }}
                                className="h-full rounded-full bg-white/75"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* final status */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 2 }}
                      className="
                        pt-5
                        font-medium
                        text-white/75
                      "
                    >
                      ✓ Documentation complete
                    </motion.div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
}