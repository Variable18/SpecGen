import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Github, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import logo from '../../assets/Specgenlogo1.png';

export function PremiumHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Features', href: '#features' },
    { label: 'Workflow', href: '#workflow' },
    { label: 'Docs', href: '#docs' },
    {
      label: 'GitHub',
      href: 'https://github.com/Shravyamogaveera19/SPECGEN',
      external: true,
    },
  ];

  return (
    <>
      <header className="fixed top-0 z-50 w-full">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="
            relative
            w-full
            border-b border-white/[0.06]
            bg-black/25
            backdrop-blur-3xl
            supports-[backdrop-filter]:bg-black/20
          "
        >
          {/* subtle ambient top lighting */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_35%)] pointer-events-none" />

          {/* subtle grid fade */}
          <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:90px_90px]" />

          <div className="relative flex items-center justify-between px-8 py-5 lg:px-14">
            {/* LEFT */}
          <Link
  to="/"
  className="flex items-center gap-4 group"
>
  <motion.img
    src={logo}
    alt="SpecGen Logo"
    whileHover={{ scale: 1.04 }}
    transition={{
      type: 'spring',
      stiffness: 240,
      damping: 18,
    }}
    className="
      h-14
      w-14
      object-contain
      opacity-95
    "
  />

  <span className="hidden sm:block text-[1.2rem] font-semibold tracking-tight text-white">
    SpecGen
  </span>
</Link>

            {/* CENTER NAV */}
            <nav className="hidden md:flex items-center gap-14">
              {navItems.map((item) => (
                <motion.div
                  key={item.label}
                  whileHover={{ y: -1 }}
                  transition={{ duration: 0.2 }}
                >
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="
                        group
                        relative
                        flex
                        items-center
                        gap-2
                        text-[15px]
                        font-medium
                        text-white/50
                        transition-all
                        duration-300
                        hover:text-white
                      "
                    >
                      {item.label}

                      <Github className="h-4 w-4 opacity-70" />

                      <span
                        className="
                          absolute
                          -bottom-2
                          left-0
                          h-px
                          w-0
                          bg-white/80
                          transition-all
                          duration-300
                          group-hover:w-full
                        "
                      />
                    </a>
                  ) : (
                    <a
                      href={item.href}
                      className="
                        group
                        relative
                        text-[15px]
                        font-medium
                        text-white/50
                        transition-all
                        duration-300
                        hover:text-white
                      "
                    >
                      {item.label}

                      <span
                        className="
                          absolute
                          -bottom-2
                          left-0
                          h-px
                          w-0
                          bg-white/80
                          transition-all
                          duration-300
                          group-hover:w-full
                        "
                      />
                    </a>
                  )}
                </motion.div>
              ))}
            </nav>

            {/* RIGHT */}
            <div className="flex items-center gap-4">
              {/* Analyze Button */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="hidden sm:block"
              >
                <Link
                  to="/repo-validator"
                  className="
                    group
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    border border-white/[0.08]
                    bg-white/[0.03]
                    px-6
                    py-3
                    text-sm
                    font-medium
                    text-white
                    transition-all
                    duration-300
                    hover:border-white/[0.14]
                    hover:bg-white/[0.05]
                  "
                >
                  Analyze

                  <ArrowRight
                    className="
                      h-4
                      w-4
                      transition-transform
                      duration-300
                      group-hover:translate-x-1
                    "
                  />
                </Link>
              </motion.div>

              {/* Mobile Menu */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="
                  md:hidden
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-xl
                  border border-white/[0.08]
                  bg-white/[0.03]
                  text-white/80
                  transition-all
                  duration-300
                  hover:bg-white/[0.05]
                  hover:text-white
                "
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </motion.button>
            </div>
          </div>

          {/* MOBILE MENU */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="
                  md:hidden
                  border-t border-white/[0.05]
                  bg-[#050505]/95
                  backdrop-blur-2xl
                "
              >
                <nav className="space-y-2 px-6 py-6">
                  {navItems.map((item) => (
                    <motion.div
                      key={item.label}
                      whileHover={{ x: 4 }}
                    >
                      {item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMobileMenuOpen(false)}
                          className="
                            flex
                            items-center
                            gap-3
                            rounded-xl
                            px-4
                            py-3
                            text-white/60
                            transition-all
                            duration-300
                            hover:bg-white/[0.04]
                            hover:text-white
                          "
                        >
                          {item.label}

                          <Github className="h-4 w-4" />
                        </a>
                      ) : (
                        <a
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="
                            block
                            rounded-xl
                            px-4
                            py-3
                            text-white/60
                            transition-all
                            duration-300
                            hover:bg-white/[0.04]
                            hover:text-white
                          "
                        >
                          {item.label}
                        </a>
                      )}
                    </motion.div>
                  ))}

                  <div className="pt-4">
                    <Link
                      to="/repo-validator"
                      onClick={() => setMobileMenuOpen(false)}
                      className="
                        flex
                        items-center
                        justify-center
                        gap-3
                        rounded-xl
                        border border-white/[0.08]
                        bg-white/[0.03]
                        px-6
                        py-3
                        text-sm
                        font-medium
                        text-white
                        transition-all
                        duration-300
                        hover:bg-white/[0.05]
                      "
                    >
                      Analyze

                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </header>

      {/* Spacer */}
      <div className="h-24" />
    </>
  );
}