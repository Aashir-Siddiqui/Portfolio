"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  Mail,
  Send,
  Linkedin,
  Instagram,
  Facebook,
  Github,
  Twitter,
  User,
  MessageSquare,
  FileText,
  Loader2,
} from "lucide-react";
import Image from "next/image";
import ShinyText from "@/components/lightswind/shiny-text";
import AnimatedButton from "@/components/AnimatedButton";
import SectionHeader from "@/components/SectionHeader";
import { SECTION_CONTAINER, SECTION_SPACING } from "@/lib/layout";
import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import { motion, MotionConfig, type Variants } from "motion/react";

// Theme-aware WhatsApp icon: white on the light-theme button, dark on the dark-theme button
function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <>
      <Image
        src="/whatsapp-light.svg"
        alt=""
        width={size}
        height={size}
        aria-hidden="true"
        unoptimized
        className="theme-icon-light block"
      />
      <Image
        src="/whatsapp-dark.svg"
        alt=""
        width={size}
        height={size}
        aria-hidden="true"
        unoptimized
        className="theme-icon-dark"
      />
    </>
  );
}

// Send icon keeps its gentle fly-away nudge; a plain <button> inside the form submits it
function SendIcon({ size = 20 }: { size?: number }) {
  return (
    <motion.span
      className="flex"
      animate={{ x: [0, 3, 0], y: [0, -3, 0] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
    >
      <Send size={size} />
    </motion.span>
  );
}

function SpinnerIcon({ size = 20 }: { size?: number }) {
  return <Loader2 size={size} className="animate-spin" />;
}

// Social Links Data
const socialLinks = [
  {
    name: "LinkedIn",
    icon: Linkedin,
    url: "https://www.linkedin.com/in/aashir-siddiqui-88a676394/",
    color: "hover:text-[#0077B5]",
    bgColor: "hover:bg-[#0077B5]/10",
  },
  {
    name: "GitHub",
    icon: Github,
    url: "https://github.com/Aashir-Siddiqui",
    color: "hover:text-foreground",
    bgColor: "hover:bg-foreground/10",
  },
  {
    name: "Instagram",
    icon: Instagram,
    url: "https://www.instagram.com/aashirsiddiqui_/?next=%2F&hl=en",
    color: "hover:text-[#E4405F]",
    bgColor: "hover:bg-[#E4405F]/10",
  },
  {
    name: "Twitter/X",
    icon: Twitter,
    url: "https://x.com/AashirSiddiquiX",
    color: "hover:text-[#1DA1F2]",
    bgColor: "hover:bg-[#1DA1F2]/10",
  },
  {
    name: "Facebook",
    icon: Facebook,
    url: "https://www.facebook.com/aashir.siddiqui.2025",
    color: "hover:text-[#1877F2]",
    bgColor: "hover:bg-[#1877F2]/10",
  },
  {
    name: "Email",
    icon: Mail,
    url: "mailto:aashirsiddiqui217@gmail.com",
    color: "hover:text-primary",
    bgColor: "hover:bg-primary/10",
  },
];

// Shared scroll-in animations (play once when the section enters the view)
const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

const cardContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.16 } },
};

const cardItem: Variants = {
  hidden: { opacity: 0, x: 40 },
  show: { opacity: 1, x: 0, transition: { duration: 0.65, ease: "easeOut" } },
};

const socialGrid: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
};

const socialItem: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 380, damping: 22 },
  },
};

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle WhatsApp contact
  const handleWhatsApp = () => {
    const phoneNumber = "923362746653";
    const message = "Hi Aashir! I'd like to discuss a project with you.";
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message,
    )}`;
    window.open(whatsappURL, "_blank");
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    // Show loading toast
    const loadingToast = toast.loading("Sending your message...");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          from_name: "Portfolio Contact Form",
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Dismiss loading toast
        toast.dismiss(loadingToast);

        // Show success toast
        toast.success("Message sent successfully! I'll get back to you soon.", {
          duration: 5000,
          position: "top-center",
          style: {
            background: "#10b981",
            color: "#fff",
            padding: "16px",
            borderRadius: "12px",
            fontSize: "14px",
            fontWeight: "500",
          },
          icon: "✅",
        });

        // Reset form
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        // Dismiss loading toast
        toast.dismiss(loadingToast);

        // Show error toast
        toast.error(result.message || "Something went wrong!", {
          duration: 5000,
          position: "top-center",
          style: {
            background: "#ef4444",
            color: "#fff",
            padding: "16px",
            borderRadius: "12px",
            fontSize: "14px",
            fontWeight: "500",
          },
          icon: "❌",
        });
      }
    } catch (error) {
      // Dismiss loading toast
      toast.dismiss(loadingToast);

      // Show error toast
      toast.error("Failed to send message. Please try again.", {
        duration: 5000,
        position: "top-center",
        style: {
          background: "#ef4444",
          color: "#fff",
          padding: "16px",
          borderRadius: "12px",
          fontSize: "14px",
          fontWeight: "500",
        },
        icon: "❌",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Toast Container */}
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: "12px",
            fontSize: "14px",
          },
        }}
      />

      <section
        id="contact"
        className={`font-roobert bg-background ${SECTION_SPACING}`}
      >
        <div className={SECTION_CONTAINER}>
          <SectionHeader
            title="Let's Build Something Remarkable"
            description="Whether it's a full-stack product, an AI-powered workflow, or cloud infrastructure, tell me about your idea and I'll get back to you with a clear plan."
          />

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Left Side - Contact Form */}
            <div className="order-2 lg:order-1 flex">
              <motion.form
                onSubmit={handleSubmit}
                className="flex w-full flex-col gap-6"
                variants={container}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.15 }}
              >
                {/* Name Field */}
                <motion.div variants={item}>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-foreground dark:text-foreground mb-2"
                  >
                    Your Name
                  </label>
                  <div className="group relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted transition-colors duration-300 group-focus-within:text-primary" />
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="Xavier"
                      className="w-full pl-12 pr-4 py-3.5 bg-surface border border-border rounded-full text-foreground dark:text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-none transition-all duration-300"
                    />
                  </div>
                </motion.div>

                {/* Email Field */}
                <motion.div variants={item}>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-foreground dark:text-foreground mb-2"
                  >
                    Your Email
                  </label>
                  <div className="group relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted transition-colors duration-300 group-focus-within:text-primary" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="xavier@example.com"
                      className="w-full pl-12 pr-4 py-3.5 bg-surface border border-border rounded-full text-foreground dark:text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-none transition-all duration-300"
                    />
                  </div>
                </motion.div>

                {/* Subject Field */}
                <motion.div variants={item}>
                  <label
                    htmlFor="subject"
                    className="block text-sm font-medium text-foreground dark:text-foreground mb-2"
                  >
                    Subject
                  </label>
                  <div className="group relative">
                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted transition-colors duration-300 group-focus-within:text-primary" />
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      placeholder="Project Inquiry"
                      className="w-full pl-12 pr-4 py-3.5 bg-surface border border-border rounded-full text-foreground dark:text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-none transition-all duration-300"
                    />
                  </div>
                </motion.div>

                {/* Message Field */}
                <motion.div variants={item} className="flex flex-1 flex-col">
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-foreground dark:text-foreground mb-2"
                  >
                    Message
                  </label>
                  <div className="group relative flex-1">
                    <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-muted transition-colors duration-300 group-focus-within:text-primary" />
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={5}
                      placeholder="Tell me about your project..."
                      className="h-full min-h-[8.5rem] w-full pl-12 pr-4 py-3.5 bg-surface border border-border rounded-3xl text-foreground placeholder:text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-none transition-all duration-300 resize-none"
                    />
                  </div>
                </motion.div>

                {/* Submit Button: same button as the rest of the site */}
                <motion.div variants={item}>
                  <AnimatedButton
                    label={isLoading ? "Sending..." : "Send Message"}
                    icon={isLoading ? SpinnerIcon : SendIcon}
                    iconSize={20}
                    size="lg"
                    fullWidth
                    disabled={isLoading}
                  />
                </motion.div>
              </motion.form>
            </div>

            {/* Right Side - Social Links & CTA */}
            <motion.div
              className="order-1 lg:order-2 flex flex-col gap-8"
              variants={cardContainer}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
            >
              {/* Get in Touch via WhatsApp */}
              <motion.div
                variants={cardItem}
                className="flex flex-1 flex-col justify-center glass border rounded-3xl p-8 transition-colors duration-300 hover:border-primary/50"
              >
                <h3 className="text-2xl font-bold text-foreground dark:text-foreground mb-4">
                  Quick Response?
                </h3>
                <p className="text-muted dark:text-muted mb-6">
                  For urgent inquiries or quick questions, reach out directly
                  via WhatsApp.
                </p>
                <AnimatedButton
                  label="Get in Touch on WhatsApp"
                  className="text-[12px] sm:text-lg"
                  icon={WhatsAppIcon}
                  iconSize={20}
                  size="lg"
                  fullWidth
                  onClick={handleWhatsApp}
                />
              </motion.div>

              {/* Social Links */}
              <motion.div
                variants={cardItem}
                className="flex flex-1 flex-col justify-center glass border rounded-3xl p-8 transition-colors duration-300 hover:border-primary/50"
              >
                <h3 className="text-2xl font-bold text-foreground dark:text-foreground mb-4">
                  Connect with Me
                </h3>
                <p className="text-muted dark:text-muted mb-6">
                  Follow me on social media or check out my work on GitHub.
                </p>

                <motion.div
                  className="grid grid-cols-3 gap-4"
                  variants={socialGrid}
                >
                  {socialLinks.map((social) => {
                    const Icon = social.icon;
                    return (
                      <motion.div
                        key={social.name}
                        variants={socialItem}
                        className="relative focus-within:z-20"
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.94 }}
                      >
                        <Link
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={social.name}
                          className={`group relative flex flex-col items-center justify-center gap-2 rounded-2xl bg-surface/50 border border-border/40 px-2 py-4 text-foreground transition-[color,background-color,border-color] duration-300 hover:border-current ${social.bgColor} ${social.color}`}
                        >
                          <Icon className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                          <span className="text-xs font-medium opacity-70 transition-opacity duration-300 group-hover:opacity-100">
                            {social.name}
                          </span>
                        </Link>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
