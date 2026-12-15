"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Instagram,
  Twitter,
  Facebook,
  Heart,
  ArrowUp,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import logo from "../../public/logo.svg";
import Link from "next/link";
import ShinyText from "./lightswind/shiny-text";
import AnimatedButton from "./AnimatedButton";
import { servicesData } from "@/lib/data";
import { SECTION_CONTAINER } from "@/lib/layout";
import { motion, MotionConfig, type Variants } from "framer-motion";

// Columns rise one after another, then their links follow
const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.05 },
  },
};

// Types
interface NavigationLink {
  name: string;
  href: string;
}

interface SocialLink {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  url: string;
  color: string;
}

interface ContactInfo {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
  href: string;
}

interface AccordionSectionProps {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
}

// Navigation Links
const navigationLinks: {
  main: NavigationLink[];
  services: NavigationLink[];
  resources: NavigationLink[];
} = {
  main: [
    { name: "About", href: "#about" },
    { name: "Skills", href: "#skills" },
    { name: "Services", href: "#services" },
    { name: "Process", href: "#process" },
    { name: "Projects", href: "#projects" },
    { name: "FAQ", href: "#faq" },
    { name: "Contact", href: "#contact" },
  ],
  // Kept in sync with the Services section (single source: servicesData)
  services: servicesData.services.map((service) => ({
    name: service.title,
    href: "#services",
  })),
  resources: [
    { name: "Blog", href: "#" },
    { name: "Case Studies", href: "#" },
    { name: "Portfolio", href: "#" },
    { name: "Resume", href: "/cv/Aashir-Siddiqui-CV.pdf" },
  ],
};

// Social Links
const socialLinks: SocialLink[] = [
  {
    name: "LinkedIn",
    icon: Linkedin,
    url: "https://www.linkedin.com/in/aashir-siddiqui-88a676394/",
    color: "hover:text-[#0077B5]",
  },
  {
    name: "GitHub",
    icon: Github,
    url: "https://github.com/Aashir-Siddiqui",
    color: "hover:text-foreground",
  },
  {
    name: "Instagram",
    icon: Instagram,
    url: "https://www.instagram.com/aashirsiddiqui_/?next=%2F&hl=en",
    color: "hover:text-[#E4405F]",
  },
  {
    name: "Twitter/X",
    icon: Twitter,
    url: "https://x.com/AashirSiddiquiX",
    color: "hover:text-[#1DA1F2]",
  },
  {
    name: "Facebook",
    icon: Facebook,
    url: "https://www.facebook.com/aashir.siddiqui.2025",
    color: "hover:text-[#1877F2]",
  },
];

// Contact Info
const contactInfo: ContactInfo[] = [
  {
    icon: Mail,
    text: "aashirsiddiqui217@gmail.com",
    href: "mailto:aashirsiddiqui217@gmail.com",
  },
  {
    icon: Phone,
    text: "+92 336 2746653",
    href: "tel:+923362746653",
  },
  {
    icon: MapPin,
    text: "Karachi, Pakistan",
    href: "#",
  },
];

// Accordion Component
const AccordionSection: React.FC<AccordionSectionProps> = ({
  title,
  children,
  isOpen,
  onToggle,
}) => {
  return (
    <div className="border-b border-border/30 dark:border-border/30">
      <button
        onClick={onToggle}
        className="w-full py-4 flex items-center justify-between text-left group"
        aria-expanded={isOpen}
      >
        <h3 className="text-base font-semibold text-foreground dark:text-foreground group-hover:text-primary transition-colors duration-300">
          {title}
        </h3>
        <ChevronDown
          className={`w-5 h-5 text-muted dark:text-muted group-hover:text-primary transition-all duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-96 pb-4" : "max-h-0"
        }`}
      >
        <div className="space-y-3">{children}</div>
      </div>
    </div>
  );
};

export default function Footer() {
  const [openSections, setOpenSections] = useState<{
    quickLinks: boolean;
    services: boolean;
    contact: boolean;
  }>({
    quickLinks: false,
    services: false,
    contact: false,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Scroll to top function
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Smooth scroll to section
  const scrollToSection = (href: string) => {
    if (href.startsWith("#")) {
      const element = document.getElementById(href.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <footer className="font-roobert relative bg-background dark:bg-background border-t border-border/50 dark:border-border/50">
      {/* Soft blurred primary light from the bottom-left corner, same idea as
          the hero. The mask fades it out at the top edge, so it blends into the
          Contact section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_top,black_60%,transparent)]"
      >
        <div className="absolute -bottom-[25%] -left-[10%] h-[85%] w-[55%] rounded-full bg-primary/30 blur-[120px] lg:w-[45%] lg:bg-primary/38 lg:blur-[150px]" />
        <div className="absolute bottom-[0%] left-[16%] h-[55%] w-[45%] rounded-full bg-primary/16 blur-[140px] lg:bg-primary/22 lg:blur-[170px]" />
        <div className="absolute bottom-[8%] left-[36%] h-[38%] w-[32%] rounded-full bg-primary/10 blur-[120px] lg:bg-primary/14 lg:blur-[150px]" />
      </div>

      {/* Accent line that draws out from the centre */}
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary to-transparent"
      />
      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-primary hover:bg-primary-hover text-background dark:text-background rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 shadow-lg hover:shadow-xl z-10 cursor-pointer"
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-5 h-5" />
      </button>

      <div className={`relative ${SECTION_CONTAINER}`}>
        {/* Main Footer Content */}
        <div className="py-12 lg:py-16">
          {/* Desktop Grid Layout */}
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="hidden lg:grid lg:grid-cols-[1.5fr_1fr_1.3fr_auto] gap-8 lg:gap-12"
          >
            {/* Column 1 - Brand & Description */}
            <motion.div variants={rise} className="space-y-6">
              <div className="flex items-center space-x-2">
                <Image src={logo} alt="Logo" width={40} height={40} />
                <span className="text-xl font-bold text-foreground dark:text-foreground">
                  aashir siddiqui
                </span>
              </div>

              <p className="text-sm text-muted dark:text-muted leading-relaxed">
                Full-Stack Developer crafting scalable, high-performance web
                applications with modern technologies and clean architecture.
              </p>

              <div className="flex items-center space-x-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <Link
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-10 h-10 rounded-full bg-surface/50 dark:bg-surface/50 border border-foreground/25 flex items-center justify-center text-muted dark:text-muted transition-all duration-300 hover:scale-110 cursor-pointer ${social.color}`}
                      aria-label={social.name}
                    >
                      <Icon className="w-4 h-4" />
                    </Link>
                  );
                })}
              </div>
            </motion.div>

            {/* Column 2 - Quick Links */}
            <motion.div variants={rise}>
              <h3 className="text-lg font-semibold text-foreground dark:text-foreground mb-4">
                Quick Links
              </h3>
              <ul className="space-y-3">
                {navigationLinks.main.map((link) => (
                  <motion.li variants={rise} key={link.name}>
                    <button
                      onClick={() => scrollToSection(link.href)}
                      className="text-sm text-muted dark:text-muted hover:text-foreground dark:hover:text-foreground transition-colors duration-300 cursor-pointer flex items-center group"
                    >
                      <span className="w-0 group-hover:w-2 h-0.5 bg-foreground transition-all duration-300 mr-0 group-hover:mr-2"></span>
                      {link.name}
                    </button>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Column 3 - Services */}
            <motion.div variants={rise}>
              <h3 className="text-lg font-semibold text-foreground dark:text-foreground mb-4">
                Services
              </h3>
              <ul className="space-y-3">
                {navigationLinks.services.map((link) => (
                  <motion.li variants={rise} key={link.name}>
                    <button
                      onClick={() => scrollToSection(link.href)}
                      className="text-sm text-muted dark:text-muted hover:text-foreground dark:hover:text-foreground transition-colors duration-300 cursor-pointer flex items-center group"
                    >
                      <span className="w-0 group-hover:w-2 h-0.5 bg-foreground transition-all duration-300 mr-0 group-hover:mr-2"></span>
                      {link.name}
                    </button>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Column 4 - Contact Info */}
            <motion.div variants={rise}>
              <h3 className="text-lg font-semibold text-foreground dark:text-foreground mb-4">
                Get in Touch
              </h3>
              <ul className="space-y-4">
                {contactInfo.map((info, index) => {
                  const Icon = info.icon;
                  return (
                    <li key={index}>
                      <a
                        href={info.href}
                        className="flex items-start space-x-3 text-sm text-muted dark:text-muted hover:text-foreground dark:hover:text-foreground transition-colors duration-300 group"
                      >
                        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform duration-300 cursor-pointer" />
                        <span className="leading-relaxed">{info.text}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6">
                <AnimatedButton
                  label="Start a Project"
                  icon={ExternalLink}
                  iconSize={18}
                  size="sm"
                  onClick={() => scrollToSection("#contact")}
                />
              </div>
            </motion.div>
          </motion.div>

          {/* Mobile Accordion Layout */}
          <motion.div
            variants={rise}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="lg:hidden space-y-6"
          >
            {/* Brand Section - Always Visible on Mobile */}
            <div className="space-y-6 pb-6 border-b border-border/30 dark:border-border/30">
              <div className="flex items-center space-x-2">
                <Image src={logo} alt="Logo" width={36} height={36} />
                <span className="text-lg font-bold text-foreground dark:text-foreground">
                  aashir siddiqui
                </span>
              </div>

              <p className="text-sm text-muted dark:text-muted leading-relaxed">
                Full-Stack Developer crafting scalable, high-performance web
                applications with modern technologies and clean architecture.
              </p>

              <div className="flex items-center space-x-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <Link
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-10 h-10 rounded-full bg-surface/50 dark:bg-surface/50 border border-foreground/25 flex items-center justify-center text-muted dark:text-muted transition-all duration-300 hover:scale-110 cursor-pointer ${social.color}`}
                      aria-label={social.name}
                    >
                      <Icon className="w-4 h-4" />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Accordions */}
            <div className="space-y-0">
              {/* Quick Links Accordion */}
              <AccordionSection
                title="Quick Links"
                isOpen={openSections.quickLinks}
                onToggle={() => toggleSection("quickLinks")}
              >
                {navigationLinks.main.map((link) => (
                  <button
                    key={link.name}
                    onClick={() => scrollToSection(link.href)}
                    className="text-sm text-muted dark:text-muted hover:text-primary dark:hover:text-primary transition-colors duration-300 cursor-pointer flex items-center group w-full"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-primary transition-all duration-300 mr-0 group-hover:mr-2"></span>
                    {link.name}
                  </button>
                ))}
              </AccordionSection>

              {/* Services Accordion */}
              <AccordionSection
                title="Services"
                isOpen={openSections.services}
                onToggle={() => toggleSection("services")}
              >
                {navigationLinks.services.map((link) => (
                  <button
                    key={link.name}
                    onClick={() => scrollToSection(link.href)}
                    className="text-sm text-muted dark:text-muted hover:text-primary dark:hover:text-primary transition-colors duration-300 cursor-pointer flex items-center group w-full"
                  >
                    <span className="w-0 group-hover:w-2 h-0.5 bg-primary transition-all duration-300 mr-0 group-hover:mr-2"></span>
                    {link.name}
                  </button>
                ))}
              </AccordionSection>

              {/* Contact Accordion */}
              <AccordionSection
                title="Get in Touch"
                isOpen={openSections.contact}
                onToggle={() => toggleSection("contact")}
              >
                {contactInfo.map((info, index) => {
                  const Icon = info.icon;
                  return (
                    <a
                      key={index}
                      href={info.href}
                      className="flex items-start space-x-3 text-sm text-muted dark:text-muted hover:text-primary dark:hover:text-primary transition-colors duration-300 group"
                    >
                      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform duration-300 cursor-pointer" />
                      <span className="leading-relaxed">{info.text}</span>
                    </a>
                  );
                })}
                <div className="pt-2">
                  <AnimatedButton
                    label="Start a Project"
                    icon={ExternalLink}
                    iconSize={18}
                    size="sm"
                    onClick={() => scrollToSection("#contact")}
                  />
                </div>
              </AccordionSection>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t-0 lg:border-t border-border/30 dark:border-border/30 py-6">
          <div className="flex justify-center text-center">
            <ShinyText
              size="sm"
              weight="normal"
              speed={3}
              intensity={1}
              shineWidth={80}
              pauseOnHover={true}
              repeat="infinite"
              gradientType="linear"
              className="text-gray-light !text-center mt-2 text-sm"
            >
              Developed By Aashir Siddiqui
            </ShinyText>
          </div>
        </div>
      </div>

      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-surface/20 to-transparent pointer-events-none"></div>
    </footer>
    </MotionConfig>
  );
}
