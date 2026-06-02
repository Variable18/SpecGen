import { motion } from 'framer-motion';
import {
  CheckCircle,
  Code,
  Database,
  FileText,
  GitBranch,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: GitBranch,
    title: 'Repository Analysis',
    description:
      'Verify and analyze any public GitHub repository with intelligent scanning',
    span: 'col-span-1 row-span-1',
  },
  {
    icon: Code,
    title: 'Architecture Extraction',
    description:
      'Automatically extract and visualize your application architecture',
    span: 'col-span-1 row-span-1',
  },
  {
    icon: FileText,
    title: 'UML Diagram Generation',
    description:
      'Generate comprehensive UML diagrams for your codebase automatically',
    span: 'col-span-1 row-span-1 lg:col-span-2',
    featured: true,
  },
  {
    icon: Zap,
    title: 'API Documentation',
    description:
      'Create professional API documentation from your code',
    span: 'col-span-1 row-span-1',
  },
  {
    icon: Database,
    title: 'AI Summarization',
    description:
      'Intelligent summaries powered by ML embeddings and semantic analysis',
    span: 'col-span-1 row-span-1',
  },
  {
    icon: CheckCircle,
    title: 'SDLC Workflow',
    description:
      'Complete software development lifecycle documentation pipeline',
    span: 'col-span-1 row-span-1',
  },
];

export function PremiumFeatures() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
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
      id="features"
      className="
        relative
        overflow-hidden
        bg-transparent
        py-32
        md:py-40
      "
    >
      {/* HERO STYLE ATMOSPHERE */}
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
            opacity-35
          "
          style={{
            background:
              'radial-gradient(ellipse at top, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.04) 30%, rgba(255,255,255,0.015) 50%, transparent 75%)',
            filter: 'blur(140px)',
          }}
        />

        {/* center glow */}
        <div
          className="
            absolute
            left-1/2
            top-[25%]
            h-[900px]
            w-[1200px]
            -translate-x-1/2
            opacity-15
          "
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)',
            filter: 'blur(120px)',
          }}
        />

        {/* terrain lines */}
        <div
          className="absolute inset-0 opacity-[0.04]"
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

        {/* subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)',
            backgroundSize: '90px 90px',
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
          className="mb-24 text-center"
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
              AI-Powered Repository Intelligence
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
            Powerful Features.
            <br />
            Cinematic Experience.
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
            Transform repositories into intelligent architecture,
            UML diagrams, semantic insights, and professional
            SDLC documentation workflows.
          </p>
        </motion.div>

        {/* BENTO GRID */}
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
            lg:grid-cols-3
          "
        >
          {features.map((feature, idx) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                className={`group relative ${feature.span}`}
              >
                {/* cinematic glow */}
                <div
                  className="
                    absolute
                    inset-0
                    rounded-[34px]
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

                {/* CARD */}
                <div
                  className="
                    relative
                    h-full
                    overflow-hidden
                    rounded-[34px]
                    border
                    border-white/[0.08]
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

                  {/* icon */}
                  <div
                    className="
                      relative
                      mb-6
                      flex
                      h-14
                      w-14
                      items-center
                      justify-center
                      rounded-2xl
                      border border-white/[0.08]
                      bg-white/[0.04]
                    "
                  >
                    <Icon className="h-6 w-6 text-white/80" />
                  </div>

                  {/* content */}
                  <h3
                    className="
                      mb-3
                      text-2xl
                      font-semibold
                      tracking-[-0.04em]
                      text-white
                    "
                  >
                    {feature.title}
                  </h3>

                  <p
                    className="
                      leading-relaxed
                      text-white/50
                    "
                  >
                    {feature.description}
                  </p>

                  {/* hover line */}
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