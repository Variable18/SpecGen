import { motion } from 'framer-motion';
import {
  CheckCircle,
  FileText,
  Upload,
  Zap,
} from 'lucide-react';

const steps = [
  {
    icon: Upload,
    number: '01',
    title: 'Upload Repository',
    description:
      'Connect your GitHub repository URL or paste repository details for analysis.',
  },
  {
    icon: Zap,
    number: '02',
    title: 'AI Analyzes Structure',
    description:
      'Our ML models parse your codebase, extract architecture, and understand dependencies.',
  },
  {
    icon: FileText,
    number: '03',
    title: 'Generate Documentation',
    description:
      'Receive complete SDLC documentation with diagrams, APIs, and guides.',
  },
  {
    icon: CheckCircle,
    number: '04',
    title: 'Download & Deploy',
    description:
      'Export comprehensive docs in multiple formats for your team.',
  },
];

export function PremiumHowItWorks() {
  return (
    <section
      id="workflow"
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
        {/* central glow */}
        <div
          className="
            absolute
            left-1/2
            top-1/2
            h-[900px]
            w-[1200px]
            -translate-x-1/2
            -translate-y-1/2
            opacity-40
          "
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.03) 40%, transparent 75%)',
            filter: 'blur(120px)',
          }}
        />

        {/* lower haze */}
        <div
          className="
            absolute
            bottom-[-20%]
            left-1/2
            h-[500px]
            w-[1000px]
            -translate-x-1/2
            opacity-20
          "
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)',
            filter: 'blur(120px)',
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
              AI Workflow Pipeline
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
            Simple Workflow.
            <br />
            Powerful Results.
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
            Transform repositories into professional SDLC documentation,
            architecture insights, UML diagrams, and deployment-ready
            reports — all within minutes.
          </p>
        </motion.div>

        {/* STEPS */}
        <div className="relative">
          {/* CONNECTING LINE */}
          <div
            className="
              absolute
              left-0
              top-[120px]
              hidden
              h-px
              w-full
              bg-gradient-to-r
              from-transparent
              via-white/[0.08]
              to-transparent
              lg:block
            "
          />

          <div
            className="
              grid
              grid-cols-1
              gap-8
              md:grid-cols-2
              lg:grid-cols-4
            "
          >
            {steps.map((step, idx) => {
              const Icon = step.icon;

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.7,
                    delay: idx * 0.08,
                  }}
                  viewport={{ once: true }}
                  className="group relative"
                >
                  {/* CARD GLOW */}
                  <div
                    className="
                      absolute
                      inset-0
                      rounded-[30px]
                      opacity-0
                      blur-[80px]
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

                    {/* STEP NUMBER */}
                    <div
                      className="
                        absolute
                        right-6
                        top-6
                        text-4xl
                        font-bold
                        tracking-[-0.06em]
                        text-white/[0.08]
                      "
                    >
                      {step.number}
                    </div>

                    {/* ICON */}
                    <div
                      className="
                        relative
                        mb-8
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
                          mb-4
                          text-xl
                          font-semibold
                          tracking-[-0.04em]
                          text-white
                        "
                      >
                        {step.title}
                      </h3>

                      <p
                        className="
                          text-sm
                          leading-relaxed
                          text-white/50
                        "
                      >
                        {step.description}
                      </p>
                    </div>

                    {/* bottom line */}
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
          </div>
        </div>
      </div>
    </section>
  );
}