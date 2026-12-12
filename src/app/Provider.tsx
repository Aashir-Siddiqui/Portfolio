"use client";

import AIChatbot from "@/components/Aichatbot";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PwaRegister from "@/components/PwaRegister";
import StickyCvButton from "@/components/StickyCvButton";
import React, { useEffect, useState } from "react";

function Provider({ children }: any) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Initialize theme on mount
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    const isDark = savedTheme ? savedTheme === "dark" : prefersDark;

    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  // Prevent flash of unstyled content
  if (!mounted) {
    return null;
  }

  return (
    <>
      <PwaRegister />
      <Navbar />
      {children}
      <AIChatbot />
      <StickyCvButton />
      <Footer />
    </>
  );
}

export default Provider;
