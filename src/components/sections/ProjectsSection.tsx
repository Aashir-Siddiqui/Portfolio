"use client";

import React, { useState, useEffect } from "react";
import { projectsData } from "@/lib/data";
import { SECTION_CONTAINER, SECTION_SPACING } from "@/lib/layout";
import SectionHeader from "@/components/SectionHeader";
import {
  ArrowUpRight,
  ExternalLink,
  Github,
  Linkedin,
  X,
  Play,
} from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

type Project = (typeof projectsData.projects)[number];

// Filter categories
const categories = ["ALL", "Full-Stack", "Frontend", "AI", "UI Engineering"];

// Helper function to check if URL is LinkedIn
function isLinkedInPost(url: string): boolean {
  return url.includes("linkedin.com/embed") || url.includes("<iframe");
}

// Helper function to extract YouTube video ID
function extractYoutubeId(url: string): string {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/,
  );
  return match ? match[1] : "";
}

// Preview image used by the cards
function getPreview(
  project: Project,
): { src: string; external: boolean } | null {
  // A dedicated 4:3 thumbnail (800x600) wins for every project type
  if (project.thumbnailUrl) {
    return { src: project.thumbnailUrl, external: false };
  }
  if (project.mediaType !== "video") {
    return { src: project.mediaUrl, external: false };
  }
  const id = extractYoutubeId(project.mediaUrl);
  if (id) {
    return {
      src: "https://img.youtube.com/vi/" + id + "/maxresdefault.jpg",
      external: true,
    };
  }
  return null;
}

export default function ProjectsSection() {
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Filter projects based on selected category
  const filteredProjects = projectsData.projects.filter((project) => {
    if (activeFilter === "ALL") return true;
    return project.type.includes(activeFilter);
  });

  return (
    <section
      id="projects"
      className={`font-roobert relative overflow-hidden bg-background ${SECTION_SPACING}`}
    >
      <div className={`relative ${SECTION_CONTAINER}`}>
        <SectionHeader
          title={projectsData.heading}
          description={projectsData.subHeading}
        />

        {/* Filters: liquid sliding pill (horizontal scroll on mobile) */}
        <div className="mb-10 flex justify-center">
          <div
            role="tablist"
            aria-label="Filter projects"
            className="relative flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-border/60 bg-surface/70 p-2 shadow-[inset_0_1px_3px_rgba(0,0,0,0.08)] backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((category) => {
              const isActive = activeFilter === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(category)}
                  className={`relative isolate shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 sm:px-5 ${
                    isActive
                      ? "text-background"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="projects-filter-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-primary"
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 24,
                        mass: 0.8,
                      }}
                    />
                  )}
                  {category === "ALL" ? "All" : category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cards grid */}
        <motion.div
          layout
          className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 56, scale: 0.9, rotateX: 18 }}
                whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{
                  duration: 0.7,
                  delay: (index % 4) * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformPerspective: 900 }}
              >
                <ProjectCard
                  project={project}
                  onOpen={() => setSelectedProject(project)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* No Results */}
        {filteredProjects.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-lg text-muted">
              No projects found in this category.
            </p>
          </div>
        )}
      </div>

      {/* Details modal */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            key={selectedProject.id}
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

// Clean card: image + name only
function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: () => void;
}) {
  const preview = getPreview(project);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={"View details of " + project.title}
      className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-3xl border border-border/60 bg-surface text-left ring-1 ring-inset ring-white/10 transition-all duration-500 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-white/10"
    >
      {/* Full-bleed image */}
      {preview ? (
        preview.external ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview.src}
            alt={project.title}
            className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.06]"
          />
        ) : (
          <Image
            src={preview.src}
            alt={project.title}
            fill
            sizes="(min-width: 1024px) 280px, 50vw"
            className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.06]"
          />
        )
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-primary/10">
          <Linkedin className="h-8 w-8 text-primary" />
        </div>
      )}

      {/* Cinematic blend: image melts into a deep gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 via-45% to-transparent transition-opacity duration-500"
      />

      {/* Info */}
      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
        <h3 className="mb-2.5 line-clamp-2 text-base font-semibold leading-tight tracking-tight text-white sm:mb-3 sm:text-xl">
          {project.title}
        </h3>
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-black transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-background sm:h-9 sm:w-9">
            <Play
              fill="currentColor"
              strokeWidth={0}
              className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5"
            />
          </span>
          <span className="truncate text-xs font-medium text-white/80 sm:text-sm">
            {project.type}
          </span>
        </div>
      </div>
    </button>
  );
}

// Details modal (full screen on small devices)
function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const isLinkedIn = isLinkedInPost(project.mediaUrl);
  const isVideo = project.mediaType === "video";
  // Modal uses the large modal image when one is provided
  const preview = project.modalImageUrl
    ? { src: project.modalImageUrl, external: false }
    : getPreview(project);
  const hasModalImage = Boolean(project.modalImageUrl);
  const hasLive = Boolean(project.liveUrl);
  const hasCode = Boolean(project.githubUrl);
  const titleId = "project-modal-title-" + project.id;

  // Close on Escape + lock page scroll while open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const mediaHref = isVideo
    ? isLinkedIn
      ? project.liveUrl
      : project.mediaUrl
    : "";

  return (
    <motion.div
      className="font-roobert fixed inset-0 z-[100] flex items-stretch justify-center sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel: full screen on mobile, centered card from sm up */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex h-dvh w-full flex-col overflow-hidden bg-surface-light dark:bg-surface sm:h-auto sm:max-h-[88vh] sm:max-w-3xl sm:rounded-3xl sm:border sm:border-border/70 sm:shadow-[0_40px_100px_-30px_rgba(0,0,0,0.6)] dark:sm:border-white/10"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30 }}
        transition={{ type: "spring", stiffness: 280, damping: 30 }}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border/70 px-5 py-4 pt-[max(1rem,env(safe-area-inset-top))] dark:border-white/10 sm:px-6 sm:pt-4">
          <div className="min-w-0">
            <h3
              id={titleId}
              className="truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl"
            >
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border text-foreground transition-all duration-300 hover:border-primary hover:bg-primary hover:text-background"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 [-webkit-overflow-scrolling:touch] sm:px-6 sm:py-6">
          {/* Media (full, uncropped) */}
          <div className="overflow-hidden rounded-2xl border border-border/70 bg-background dark:border-white/10">
            {isVideo ? (
              <Link
                href={mediaHref}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  "group/video relative block " +
                  (hasModalImage ? "" : "aspect-video")
                }
                aria-label={"Open " + project.title}
              >
                {preview ? (
                  preview.external ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={preview.src}
                      alt={project.title}
                      className="h-full w-full object-cover"
                    />
                  ) : hasModalImage ? (
                    <Image
                      src={preview.src}
                      alt={project.title}
                      width={1400}
                      height={800}
                      sizes="(min-width: 768px) 720px, 100vw"
                      className="block h-auto w-full"
                    />
                  ) : (
                    <Image
                      src={preview.src}
                      alt={project.title}
                      fill
                      sizes="(min-width: 768px) 720px, 100vw"
                      className="object-cover object-top"
                    />
                  )
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#0077B5]/10">
                    <Linkedin className="h-12 w-12 text-[#0077B5]" />
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-all duration-300 group-hover/video:bg-black/35">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-background">
                    <ExternalLink className="h-6 w-6" />
                  </span>
                </div>
              </Link>
            ) : (
              <Image
                src={project.mediaUrl}
                alt={project.title}
                width={1400}
                height={800}
                sizes="(min-width: 768px) 720px, 100vw"
                className="block h-auto w-full"
              />
            )}
          </div>

          {/* Type */}
          <div className="mt-5">
            <span className="inline-flex rounded-full bg-primary px-3 py-1 text-xs font-medium text-background">
              {project.type}
            </span>
          </div>

          {/* About */}
          <section className="mt-5">
            <h4 className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-muted">
              About
            </h4>
            <p className="text-sm leading-7 text-foreground/85 sm:text-base">
              {project.description}
            </p>
          </section>

          {/* Tech stack */}
          <section className="mt-6">
            <h4 className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-muted">
              Tech Stack
            </h4>
            <ul className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <li
                  key={tech}
                  className="rounded-full border border-border bg-background/40 px-3 py-1.5 text-xs font-medium text-foreground/80"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Footer actions */}
        {(hasLive || hasCode) && (
          <div className="flex shrink-0 gap-3 border-t border-border/70 bg-surface-light px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 dark:border-white/10 dark:bg-surface sm:px-6 sm:pb-4">
            {hasLive && (
              <Link
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-background transition-all duration-300 hover:bg-primary-hover sm:flex-none sm:px-8"
              >
                Live Demo
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
            {hasCode && (
              <Link
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border/70 px-5 py-3 text-sm font-semibold text-foreground transition-all duration-300 hover:bg-surface dark:border-white/10 sm:flex-none sm:px-8"
              >
                <Github className="h-4 w-4" />
                Code
              </Link>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
