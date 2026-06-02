import { motion } from 'framer-motion';
import { BarChart3, FileText, Terminal } from 'lucide-react';
import { useState } from 'react';

const previewTabs = [
  { id: 'docs', label: 'Documentation', icon: FileText },
  { id: 'architecture', label: 'Architecture', icon: BarChart3 },
  { id: 'terminal', label: 'Terminal Output', icon: Terminal },
];

export function PremiumDemo() {
  const [activeTab, setActiveTab] = useState('docs');

  return (
    <section
      id="docs"
      className="
        relative
        overflow-hidden
        bg-transparent
        py-28
        md:py-36
      "
    >
      {/* CONTENT */}
      <div className="relative z-10 mx-auto max-w-7xl px-8 lg:px-14">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="mb-20 text-center"
        >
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
              Live Repository Intelligence Preview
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
            See SpecGen
            <br />
            In Action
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
            Experience AI-powered repository analysis, UML generation,
            architecture extraction, and intelligent SDLC documentation —
            all in one seamless workflow.
          </p>
        </motion.div>

        {/* MAIN PANEL */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-6xl"
        >
          {/* CINEMATIC GLOW */}
          <div className="absolute inset-0 -z-10">
            {/* main glow */}
            <div
              className="
                absolute
                left-1/2
                top-1/2
                h-[900px]
                w-[900px]
                -translate-x-1/2
                -translate-y-1/2
                rounded-full
                opacity-60
              "
              style={{
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.05) 30%, rgba(255,255,255,0.02) 50%, transparent 75%)',
                filter: 'blur(140px)',
              }}
            />

            {/* lower haze */}
            <div
              className="
                absolute
                bottom-[-10%]
                left-1/2
                h-[400px]
                w-[800px]
                -translate-x-1/2
                rounded-full
                opacity-30
              "
              style={{
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%)',
                filter: 'blur(120px)',
              }}
            />
          </div>

          {/* GLASS PANEL */}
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
            {/* top reflection */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.05),transparent_40%)]" />

            {/* TOP BAR */}
            <div
              className="
                relative
                border-b
                border-white/[0.06]
                bg-[rgba(255,255,255,0.015)]
                px-6
                py-5
              "
            >
              <div className="flex flex-wrap gap-3">
                {previewTabs.map((tab) => {
                  const Icon = tab.icon;

                  return (
                    <motion.button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      className={`
                        flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition-all duration-300
                        ${
                          activeTab === tab.id
                            ? 'border border-white/[0.12] bg-white/[0.08] text-white shadow-[0_0_30px_rgba(255,255,255,0.06)]'
                            : 'border border-transparent text-white/45 hover:border-white/[0.08] hover:bg-white/[0.03] hover:text-white/80'
                        }
                      `}
                    >
                      <Icon className="h-4 w-4" />

                      <span>{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* CONTENT AREA */}
            <div className="relative min-h-[650px] p-8 md:p-12">
              {/* DOCS TAB */}
              {activeTab === 'docs' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-6"
                >
                  <h3 className="text-2xl font-semibold text-white">
                    Generated Documentation
                  </h3>

                  <div className="space-y-4">
                    {[
                      'Requirements Documentation',
                      'Architecture Overview',
                      'API Specifications',
                      'Database Schema Analysis',
                      'Deployment Pipeline Guide',
                      'Testing & Quality Reports',
                    ].map((item, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        className="
                          flex
                          items-center
                          gap-4
                          rounded-2xl
                          border border-white/[0.06]
                          bg-white/[0.02]
                          px-5 py-4
                          transition-all
                          duration-300
                          hover:border-white/[0.12]
                          hover:bg-white/[0.03]
                        "
                      >
                        <div className="h-2 w-2 rounded-full bg-white/70" />

                        <span className="text-white/75">
                          {item}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ARCHITECTURE TAB */}
              {activeTab === 'architecture' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-8"
                >
                  <h3 className="text-2xl font-semibold text-white">
                    Architecture Insights
                  </h3>

                  <div className="grid gap-6 md:grid-cols-2">
                    {[
                      {
                        title: 'Frontend System',
                        items: [
                          'React + TypeScript',
                          'Framer Motion UI',
                          'TailwindCSS',
                        ],
                      },
                      {
                        title: 'Backend Infrastructure',
                        items: [
                          'Express API Layer',
                          'FastAPI ML Services',
                          'MongoDB Storage',
                        ],
                      },
                      {
                        title: 'Repository Intelligence',
                        items: [
                          'Dependency Mapping',
                          'Semantic Code Analysis',
                          'Architecture Detection',
                        ],
                      },
                      {
                        title: 'Documentation Engine',
                        items: [
                          'UML Generation',
                          'SDLC Documentation',
                          'Export Pipelines',
                        ],
                      },
                    ].map((section, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        className="
                          rounded-2xl
                          border border-white/[0.06]
                          bg-white/[0.02]
                          p-6
                        "
                      >
                        <h4 className="mb-4 text-lg font-medium text-white">
                          {section.title}
                        </h4>

                        <div className="space-y-3">
                          {section.items.map((item, itemIdx) => (
                            <div
                              key={itemIdx}
                              className="flex items-center gap-3 text-white/55"
                            >
                              <div className="h-1.5 w-1.5 rounded-full bg-white/50" />

                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* TERMINAL TAB */}
              {activeTab === 'terminal' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                  className="
                    space-y-4
                    rounded-2xl
                    border border-white/[0.06]
                    bg-black/30
                    p-8
                    font-mono
                    text-sm
                  "
                >
                  {[
                    '$ specgen analyze https://github.com/project/repository',
                    '',
                    '✓ Repository cloned successfully',
                    '✓ 342 files analyzed',
                    '✓ React + Express architecture detected',
                    '✓ Dependencies mapped successfully',
                    '✓ Semantic ML analysis complete',
                    '✓ UML diagrams generated',
                    '✓ SDLC documentation created',
                    '',
                    'Analysis Score: 8.7/10',
                    'Documentation Export Ready',
                  ].map((line, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className={`
                        ${
                          line.includes('✓')
                            ? 'text-white/70'
                            : line.includes('$')
                            ? 'text-white'
                            : line.includes('Score')
                            ? 'text-white/90'
                            : 'text-white/40'
                        }
                      `}
                    >
                      {line || <br />}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}