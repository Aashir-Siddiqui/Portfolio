import type { Metadata, Viewport } from "next";
import { Roboto, Poppins } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Provider from "./Provider";
import { StructuredData } from "./StructuredData";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
  preload: true,
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
  preload: true,
});

const roobert = localFont({
  variable: "--font-roobert",
  src: [
    {
      path: "../fonts/roobert/RoobertTRIAL-Light-BF67243fd502239.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../fonts/roobert/RoobertTRIAL-Regular-BF67243fd53fdf2.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/roobert/RoobertTRIAL-Medium-BF67243fd53e059.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/roobert/RoobertTRIAL-SemiBold-BF67243fd54213d.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../fonts/roobert/RoobertTRIAL-Bold-BF67243fd540abb.otf",
      weight: "700",
      style: "normal",
    },
  ],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

// SEO Metadata
export const metadata: Metadata = {
  metadataBase: new URL("https://aashirsiddiqui.vercel.app"),

  title: {
    default:
      "Aashir Siddiqui - Full-Stack Developer | React, Next.js, Node.js Expert",
    template: "%s | Aashir Siddiqui",
  },

  description:
    "Full-Stack Developer specializing in React, Next.js, Node.js, and AI integration. Building modern, scalable web applications with clean architecture and powerful performance. Available for freelance projects in Karachi, Pakistan.",

  keywords: [
    "Aashir Siddiqui",
    "Full-Stack Developer",
    "React Developer",
    "Next.js Developer",
    "Node.js Developer",
    "MERN Stack",
    "Web Developer",
    "Frontend Developer",
    "Backend Developer",
    "JavaScript Developer",
    "TypeScript Developer",
    "Python Developer",
    "AI Integration",
    "Web Development",
    "Karachi Pakistan",
    "Software Engineer",
    "UI/UX Developer",
    "API Development",
    "MongoDB",
    "Express.js",
    "GraphQL",
    "Portfolio Website",
    "Freelance Developer",
    "Web3 Developer",
    "REST API",
    "Microservices",
  ],

  authors: [
    { name: "Aashir Siddiqui", url: "https://aashirsiddiqui.vercel.app" },
  ],
  creator: "Aashir Siddiqui",
  publisher: "Aashir Siddiqui",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://aashirsiddiqui.vercel.app",
    title: "Aashir Siddiqui - Full-Stack Developer & Creative Engineer",
    description:
      "Full-Stack Developer specializing in React, Next.js, Node.js, and AI integration. Building modern, scalable web applications with clean architecture.",
    siteName: "Aashir Siddiqui Portfolio",
    images: [
      {
        url: "/hero-screenshot.png",
        width: 1200,
        height: 630,
        alt: "Aashir Siddiqui - Full-Stack Developer Portfolio",
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Aashir Siddiqui - Full-Stack Developer & Creative Engineer",
    description:
      "Full-Stack Developer specializing in React, Next.js, Node.js, and AI integration.",
    creator: "@AashirSiddiquiX",
    images: ["/logo.svg"],
  },

  alternates: {
    canonical: "https://aashirsiddiqui.vercel.app",
  },

  category: "technology",

  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
  },
};

// Lets env(safe-area-inset-*) work on notched phones / installed PWA
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Structured Data */}
        <StructuredData />

        {/* Additional SEO Meta Tags */}
        <link rel="canonical" href="https://aashirsiddiqui.vercel.app" />

        {/* Favicon */}
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />

        {/* Theme Color */}
        <meta
          name="theme-color"
          content="#006a75"
          media="(prefers-color-scheme: light)"
        />
        <meta
          name="theme-color"
          content="#0a0a0a"
          media="(prefers-color-scheme: dark)"
        />

        {/* Web app manifest is generated by src/app/manifest.ts and linked automatically */}

        {/* Preconnect for Performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        <script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="97545cad-53fa-4128-8062-2fa7b8b0dd41"
        />
      </head>
      <body
        className={`${roboto.variable} ${poppins.variable} ${roobert.variable} antialiased`}
        suppressHydrationWarning
      >
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
