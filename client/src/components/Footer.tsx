import { motion } from 'framer-motion';
import {
  Github,
  Linkedin,
  Mail,
  Twitter,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import Specgenlogo from '../../assets/Specgenlogo1.png';

export function PremiumFooter() {
  const footerLinks = [
    {
      title: 'Product',
      links: [
        { label: 'Features', href: '#features' },
        { label: 'Workflow', href: '#workflow' },
        { label: 'Documentation', href: '#docs' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About', href: '#' },
        { label: 'Blog', href: '#' },
        { label: 'Contact', href: '#' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: 'API Reference', href: '#' },
        { label: 'Architecture', href: '#' },
        { label: 'System Status', href: '#' },
      ],
    },
  ];

  const socialLinks = [
    {
      icon: Github,
      href: 'https://github.com/Shravyamogaveera19/SPECGEN',
      label: 'GitHub',
    },
    {
      icon: Twitter,
      href: '#',
      label: 'Twitter',
    },
    {
      icon: Linkedin,
      href: '#',
      label: 'LinkedIn',
    },
    {
      icon: Mail,
      href: 'mailto:contact@specgen.dev',
      label: 'Email',
    },
  ];

  return (
    <footer
      className="
        relative
        overflow-hidden
        border-t
        border-white/[0.06]
        bg-transparent
      "
    >
      {/* ATMOSPHERIC BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* top glow */}
        <div
          className="
            absolute
            top-[-20%]
            left-1/2
            h-[600px]
            w-[1000px]
            -translate-x-1/2
            opacity-40
          "
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 40%, transparent 75%)',
            filter: 'blur(120px)',
          }}
        />

        {/* lower haze */}
        <div
          className="
            absolute
            bottom-[-30%]
            left-1/2
            h-[500px]
            w-[900px]
            -translate-x-1/2
            opacity-30
          "
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.06), transparent 70%)',
            filter: 'blur(120px)',
          }}
        />

        {/* subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.012]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)',
            backgroundSize: '70px 70px',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-8 py-24 lg:px-14">
        {/* TOP SECTION */}
        <div className="grid grid-cols-1 gap-16 md:grid-cols-5">
          {/* BRAND */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="md:col-span-2"
          >
            <Link
              to="/"
              className="group mb-6 flex items-center gap-4"
            >
             <div className="flex items-start gap-4">
  {/* Logo */}
  <img
    src={Specgenlogo}
    alt="SpecGen Logo"
    className="
      h-14
      w-14
      object-contain
      opacity-95
    "
  />

      
              </div>

              <span
                className="
                  text-2xl
                  font-semibold
                  tracking-[-0.05em]
                  text-white
                "
              >
                SpecGen
              </span>
            </Link>

            <p
              className="
                max-w-md
                text-sm
                leading-relaxed
                text-white/50
              "
            >
              AI-powered repository intelligence platform designed to
              transform complex codebases into architecture insights,
              UML diagrams, and professional SDLC documentation.
            </p>

            {/* SOCIALS */}
            <div className="mt-8 flex items-center gap-4">
              {socialLinks.map((social, idx) => {
                const Icon = social.icon;

                return (
                  <motion.a
                    key={idx}
                    href={social.href}
                    target={
                      social.href.startsWith('http')
                        ? '_blank'
                        : undefined
                    }
                    rel={
                      social.href.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.95 }}
                    className="
                      group
                      relative
                      flex
                      h-11
                      w-11
                      items-center
                      justify-center
                      overflow-hidden
                      rounded-xl
                      border border-white/[0.08]
                      bg-white/[0.03]
                      text-white/45
                      backdrop-blur-xl
                      transition-all
                      duration-300
                      hover:border-white/[0.14]
                      hover:bg-white/[0.05]
                      hover:text-white
                    "
                  >
                    {/* hover glow */}
                    <div
                      className="
                        absolute
                        inset-0
                        bg-[radial-gradient(circle,rgba(255,255,255,0.08),transparent_70%)]
                        opacity-0
                        transition-opacity
                        duration-300
                        group-hover:opacity-100
                      "
                    />

                    <Icon className="relative z-10 h-5 w-5" />
                  </motion.a>
                );
              })}
            </div>
          </motion.div>

          {/* LINKS */}
          {footerLinks.map((section, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: idx * 0.08,
              }}
              viewport={{ once: true }}
            >
              <h3
                className="
                  mb-5
                  text-sm
                  font-semibold
                  uppercase
                  tracking-[0.18em]
                  text-white/85
                "
              >
                {section.title}
              </h3>

              <ul className="space-y-4">
                {section.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <a
                      href={link.href}
                      className="
                        group
                        relative
                        text-sm
                        text-white/45
                        transition-all
                        duration-300
                        hover:text-white/90
                      "
                    >
                      {link.label}

                      <span
                        className="
                          absolute
                          -bottom-1
                          left-0
                          h-px
                          w-0
                          bg-white/70
                          transition-all
                          duration-300
                          group-hover:w-full
                        "
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* DIVIDER */}
        <div
          className="
            my-14
            h-px
            bg-gradient-to-r
            from-transparent
            via-white/[0.08]
            to-transparent
          "
        />

        {/* BOTTOM */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="
            flex
            flex-col
            items-center
            justify-between
            gap-5
            text-sm
            text-white/35
            md:flex-row
          "
        >
          <p>
            © 2026 SpecGen. Repository Intelligence Platform.
          </p>

          <div className="flex items-center gap-6">
            <a
              href="#"
              className="transition-colors hover:text-white/70"
            >
              Privacy Policy
            </a>

            <a
              href="#"
              className="transition-colors hover:text-white/70"
            >
              Terms
            </a>

            <a
              href="#"
              className="transition-colors hover:text-white/70"
            >
              Cookies
            </a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}