"use client";

import React, { useState, useEffect } from "react";
import { Contact } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";
import logo from "../../public/logo.svg";
import { ToggleTheme } from "../components/lightswind/toggle-theme";
import AnimatedButton from "./AnimatedButton";
import { SECTION_CONTAINER } from "@/lib/layout";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Detect active section
      const sections = [
        "home",
        "about",
        "skills",
        "services",
        "process",
        "projects",
        "testimonials",
        "faq",
        "contact",
      ];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop;
          const offsetHeight = element.offsetHeight;

          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "About", href: "about" },
    { name: "Skills", href: "skills" },
    { name: "Services", href: "services" },
    { name: "Process", href: "process" },
    { name: "Projects", href: "projects" },
    { name: "Testimonials", href: "testimonials" },
    { name: "FAQ", href: "faq" },
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setMobileMenuOpen(false);
    }
  };

  return (
    <motion.nav
      initial={{ y: -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`font-roobert fixed inset-x-0 top-0 z-50 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        scrolled ? "pt-2" : "pt-0"
      }`}
    >
      {/* Same container as every section: the bar never gets wider than the content */}
      <div className={SECTION_CONTAINER}>
        <div
          className={`rounded-full ring-1 ring-inset transition-[background-color,box-shadow,padding,backdrop-filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled
              ? "ring-border bg-background/80 backdrop-blur-xl shadow-lg px-3 sm:px-4"
              : "ring-transparent bg-transparent backdrop-blur-none shadow-none px-0"
          }`}
        >
          <div
            className={`flex justify-between items-center transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              scrolled ? "h-16" : "h-20"
            }`}
          >
            <button
              onClick={() => scrollToSection("home")}
              className="flex items-center group focus:outline-none space-x-1 cursor-pointer"
            >
              <div
                className={`w-11 h-11 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  scrolled ? "scale-90" : "scale-100"
                }`}
              >
                <Image src={logo} alt="logo" width={44} height={44} />
              </div>
              <span className="font-bold text-xl text-foreground">
                aashir
              </span>
            </button>

            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => scrollToSection(link.href)}
                  className={`relative cursor-pointer px-2 lg:px-4 py-2 rounded-full text-sm lg:text-base font-medium transition-colors duration-300 ${
                    activeSection === link.href
                      ? "text-foreground"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {/* One pill that glides from link to link */}
                  {activeSection === link.href && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-full bg-surface"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}

                  <span className="relative">{link.name}</span>
                </button>
              ))}
            </div>

            <div className="hidden md:flex items-center space-x-3">
              <ToggleTheme
                animationType="circle-spread"
                duration={500}
                className="p-2.5 rounded-full transition-all duration-300 cursor-pointer transform hover:scale-110 text-muted hover:text-foreground hover:bg-surface/70"
              />

              <AnimatedButton
                label="Contact"
                icon={Contact}
                iconSize={18}
                onClick={() => scrollToSection("contact")}
                size="md"
              />
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl transition-all duration-300 transform hover:scale-110 text-muted hover:text-foreground hover:bg-surface/70"
            >
              <div className="relative w-6 h-6">
                <span
                  className={`absolute top-1.5 left-0 w-full h-0.5 bg-current rounded-full transition-all duration-300 ${
                    mobileMenuOpen ? "rotate-45 translate-y-1.5" : ""
                  }`}
                />
                <span
                  className={`absolute top-3 left-0 w-full h-0.5 bg-current rounded-full transition-all duration-300 ${
                    mobileMenuOpen ? "opacity-0" : ""
                  }`}
                />
                <span
                  className={`absolute top-4.5 left-0 w-full h-0.5 bg-current rounded-full transition-all duration-300 ${
                    mobileMenuOpen ? "-rotate-45 -translate-y-1.5" : ""
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        <div
          className={`md:hidden absolute left-4 right-4 sm:left-6 sm:right-6 top-full mt-2 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            mobileMenuOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="rounded-3xl border border-border bg-background/99 dark:bg-background/99 backdrop-blur-xl px-4 py-4 space-y-1 shadow-lg">
            {navLinks.map((link, index) => (
              <button
                key={link.name}
                onClick={() => scrollToSection(link.href)}
                className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all duration-500 transform ${
                  activeSection === link.href
                    ? "text-primary"
                    : "text-muted hover:text-foreground"
                } ${
                  mobileMenuOpen
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-4 opacity-0"
                }`}
                style={{
                  transitionDelay: mobileMenuOpen ? `${index * 50}ms` : "0ms",
                }}
              >
                {link.name}
              </button>
            ))}

            <div
              className={`pt-3 flex items-center space-x-2 transition-all duration-500 ${
                mobileMenuOpen
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
              style={{
                transitionDelay: mobileMenuOpen ? "300ms" : "0ms",
              }}
            >
              <div className="flex-1 flex justify-center">
                <ToggleTheme
                  animationType="circle-spread"
                  duration={500}
                  className="p-3 rounded-full transition-all duration-300 transform hover:scale-105 text-muted hover:text-foreground"
                />
              </div>
              <AnimatedButton
                label="Contact"
                icon={Contact}
                iconSize={18}
                onClick={() => scrollToSection("contact")}
                size="lg"
              />
            </div>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
