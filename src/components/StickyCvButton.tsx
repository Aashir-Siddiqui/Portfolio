"use client";

import { Download } from "@/components/lightswind/Download";

const CV_PATH = "/cv/Aashir-Siddiqui-CV.pdf";
const CV_FILE_NAME = "Aashir-Siddiqui-CV.pdf";

export default function StickyCvButton() {
  const handleDownloadCV = () => {
    const link = document.createElement("a");
    link.href = CV_PATH;
    link.download = CV_FILE_NAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={handleDownloadCV}
      className="fixed bottom-6 left-6 z-50 group cursor-pointer"
      aria-label="Download CV"
    >
      {/* Main Button with animated Download icon */}
      <div className="relative w-14 h-14 bg-primary hover:bg-primary-hover text-background rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95">
        <Download width={24} height={24} stroke="currentColor" />
      </div>

      {/* Hover label */}
      <span className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-full border border-border/50 bg-background/95 px-3 py-1.5 text-xs font-medium text-foreground opacity-0 shadow-lg backdrop-blur-xl transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        Download CV
      </span>
    </button>
  );
}
