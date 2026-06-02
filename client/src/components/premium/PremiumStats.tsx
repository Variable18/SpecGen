import { motion } from 'framer-motion';
import {
  Code,
  Database,
  FileText,
  Zap,
} from 'lucide-react';

const stats = [
  {
    icon: Database,
    label: 'Repository Intelligence',
    description: 'Deep codebase analysis & indexing',
  },
  {
    icon: Zap,
    label: 'UML Generation',
    description: 'Automatic architecture visualization',
  },
  {
    icon: Code,
    label: 'Multi-Language Support',
    description: 'TypeScript, Python, Java, Go & more',
  },
  {
    icon: FileText,
    label: 'Documentation Automation',
    description: 'AI-powered comprehensive docs',
  },
];

export function PremiumStats() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
      },
    },
  };

  return (
    <section
      className="
        relative
        overflow-hidden
        bg-transparent
        py-28
        md:py-36
      "
    >
      {/* ATMOSPHERIC LIGHTING */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* top cinematic glow */}
        <div
          className="
            absolute
            left-1/2
            top-[-20%]
            h-[900px]
            w-[1400px]
            -translate-x-1/2
            opacity-40
          "
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 40%, transparent 75%)',
            filter: 'blur(120px)',
          }}
        />

        {/* lower ambient haze */}
        <div
          className="
            absolute
            bottom-[-20%]
            left-1/2
            h-[600px]
            w-[1200px]
            -translate-x-1/2
            opacity-25
          "
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)',
            filter: 'blur(140px)',
          }}
        />
      </div>

      {/* CONTENT */}
      <div className="relative z-10 mx-auto max-w-7xl px-8 lg:px-14">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="mb-20 text-center"
        >
          {/* badge */}
          <div
            className="
              mb-6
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
              Repository Intelligence System
            </span>
          </div>

          <h2
            className="
              text-5xl
              font-bold
              tracking-[-0.06em]
              text-white
              md:text-7xl
            "
          >
            Built for Modern
            <br />
            Development Teams
          </h2>

          <p
            className="
              mx-auto
              mt-6
              max-w-2xl
              text-lg
              leading-relaxed
              text-white/55
            "
          >
            Advanced AI-powered repository analysis designed for scalable
            engineering workflows, architecture extraction, and intelligent
            documentation automation.
          </p>
        </motion.div>

        {/* STATS GRID */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="
            grid
            grid-cols-1
            gap-8
            md:grid-cols-2
            lg:grid-cols-4
          "
        >
          {stats.map((stat, idx) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                whileHover={{
                  y: -8,
                }}
                className="group relative"
              >
                {/* CARD GLOW */}
                <div
                  className="
                    absolute
                    inset-0
                    rounded-[30px]
                    opacity-0
                    blur-[90px]
                    transition-all
                    duration-500
                    group-hover:opacity-100
                  "
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,255,255,0.10), transparent 70%)',
                  }}
                />

                {/* MAIN CARD */}
                <div
                  className="
                    relative
                    h-full
                    overflow-hidden
                    rounded-[28px]
                    border border-white/[0.08]
                    bg-[rgba(255,255,255,0.03)]
                    p-8
                    backdrop-blur-3xl
                    transition-all
                    duration-500
                    group-hover:border-white/[0.14]
                    group-hover:bg-[rgba(255,255,255,0.04)]
                  "
                >
                  {/* top reflection */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.04),transparent_35%)]" />

                  {/* subtle number */}
                  <div
                    className="
                      absolute
                      right-6
                      top-5
                      text-5xl
                      font-bold
                      tracking-[-0.08em]
                      text-white/[0.05]
                    "
                  >
                    0{idx + 1}
                  </div>

                  {/* ICON */}
                  <div
                    className="
                      relative
                      mb-7
                      flex
                      h-14
                      w-14
                      items-center
                      justify-center
                      rounded-2xl
                      border border-white/[0.08]
                      bg-white/[0.04]
                      backdrop-blur-xl
                    "
                  >
                    {/* icon glow */}
                    <div
                      className="
                        absolute
                        inset-0
                        rounded-2xl
                        bg-[radial-gradient(circle,rgba(255,255,255,0.10),transparent_70%)]
                      "
                    />

                    <Icon className="relative z-10 h-6 w-6 text-white/80" />
                  </div>

                  {/* CONTENT */}
                  <div className="relative z-10">
                    <h3
                      className="
                        mb-3
                        text-lg
                        font-semibold
                        tracking-[-0.04em]
                        text-white
                      "
                    >
                      {stat.label}
                    </h3>

                    <p
                      className="
                        text-sm
                        leading-relaxed
                        text-white/50
                      "
                    >
                      {stat.description}
                    </p>
                  </div>

                  {/* bottom hover line */}
                  <div
                    className="
                      mt-8
                      h-px
                      w-0
                      bg-white/60
                      transition-all
                      duration-500
                      group-hover:w-full
                    "
                  />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}