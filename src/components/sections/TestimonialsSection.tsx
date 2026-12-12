"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { testimonialsData } from "@/lib/data";
import { SECTION_CONTAINER, SECTION_SPACING } from "@/lib/layout";
import SectionHeader from "@/components/SectionHeader";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";

const AUTOPLAY_MS = 5000;

export default function TestimonialsSection() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    loop: true,
    skipSnaps: false,
    dragFree: false,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const carouselRef = useRef<HTMLDivElement>(null);
  const carouselInView = useInView(carouselRef, { amount: 0.3 });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);

    // Pause autoplay while the user is dragging the carousel
    const pause = () => setIsPaused(true);
    const resume = () => setIsPaused(false);
    emblaApi.on("pointerDown", pause);
    emblaApi.on("pointerUp", resume);

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
      emblaApi.off("pointerDown", pause);
      emblaApi.off("pointerUp", resume);
    };
  }, [emblaApi, onSelect]);

  // Autoplay: only while visible and not hovered/dragged. The timer restarts
  // after every slide change, so a manual click never causes a double jump.
  useEffect(() => {
    if (!emblaApi || isPaused || !carouselInView) return;

    const timer = setTimeout(() => emblaApi.scrollNext(), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [emblaApi, isPaused, carouselInView, selectedIndex]);

  return (
    <section
      id="testimonials"
      className={`font-roobert bg-background ${SECTION_SPACING}`}
    >
      <div className={SECTION_CONTAINER}>
        <SectionHeader
          title={testimonialsData.heading}
          description={testimonialsData.subHeading}
        />

        {/* Carousel */}
        <motion.div
          ref={carouselRef}
          className="relative md:px-14"
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div
            className="-mx-3 overflow-hidden"
            ref={emblaRef}
          >
            <div className="flex py-2">
              {testimonialsData.testimonials.map((testimonial, index) => (
                <div
                  key={testimonial.id}
                  className="min-w-0 flex-[0_0_100%] px-3 sm:flex-[0_0_50%] lg:flex-[0_0_33.3333%]"
                >
                  <motion.div
                    className="h-full"
                    initial={{ opacity: 0, y: 60, rotate: 3, scale: 0.92 }}
                    whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      type: "spring",
                      stiffness: 120,
                      damping: 16,
                      delay: (index % 3) * 0.15,
                    }}
                  >
                    <TestimonialCard
                      testimonial={testimonial}
                      isActive={index === selectedIndex}
                    />
                  </motion.div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons - Desktop */}
          <button
            onClick={scrollPrev}
            aria-label="Previous testimonial"
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 items-center justify-center rounded-full bg-surface/80 backdrop-blur-xl border border-border/30 text-foreground transition-all duration-300 cursor-pointer hover:bg-primary hover:text-background hover:border-primary active:scale-95"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={scrollNext}
            aria-label="Next testimonial"
            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 items-center justify-center rounded-full bg-surface/80 backdrop-blur-xl border border-border/30 text-foreground transition-all duration-300 cursor-pointer hover:bg-primary hover:text-background hover:border-primary active:scale-95"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </motion.div>

        {/* Dots Indicator */}
        <div className="flex justify-center items-center gap-2 mt-8">
          {testimonialsData.testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => emblaApi?.scrollTo(index)}
              aria-label={`Go to testimonial ${index + 1}`}
              aria-current={index === selectedIndex}
              className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
                index === selectedIndex
                  ? "w-8 bg-primary"
                  : "w-2 bg-border hover:bg-primary/50"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// Individual Testimonial Card Component
interface TestimonialCardProps {
  testimonial: (typeof testimonialsData.testimonials)[0];
  isActive: boolean;
}

function TestimonialCard({ testimonial, isActive }: TestimonialCardProps) {
  return (
    // The centered card is in focus; its neighbours step back
    <div
      className={`group relative h-full min-h-[320px] transition-all duration-500 ease-out ${
        isActive ? "-translate-y-1 opacity-100" : "translate-y-0 opacity-50"
      }`}
    >
      <div className="relative bg-surface/60 backdrop-blur-xl border border-border/20 rounded-3xl p-6 sm:p-8 overflow-hidden hover:border-primary/30 transition-colors duration-500 h-full flex flex-col">
        {/* Accent line that draws in when the card becomes active */}
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-primary/70 transition-transform duration-700 ease-out ${
            isActive ? "scale-x-100" : "scale-x-0"
          }`}
        />

        {/* Top Section - Client Info */}
        <div className="flex items-start gap-4 mb-6 flex-shrink-0">
          <div className="relative flex-shrink-0">
            <div className={`relative w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center overflow-hidden p-0 sm:p-1 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isActive ? "scale-110 rotate-0" : "scale-90 -rotate-12"}`}>
              <Image
                src={testimonial.avatar}
                alt={testimonial.name}
                width={40}
                height={40}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Name & Company */}
          <div className="flex-1 min-w-0">
            <h4 className="text-lg font-bold text-foreground mb-1 truncate">
              {testimonial.name}
            </h4>
            <p className="text-sm text-muted truncate">{testimonial.role}</p>
            <p className="text-xs text-muted/60 truncate">
              {testimonial.company}
            </p>
          </div>

          {/* Star Rating: stars pop in one after another on the active card */}
          <div className="flex items-center gap-0.5 flex-shrink-0">
            {[...Array(testimonial.rating)].map((_, index) => (
              <Star
                key={index}
                className={`w-3.5 h-3.5 fill-primary/80 text-primary/80 transition-all duration-300 ${
                  isActive ? "scale-100 opacity-100" : "scale-50 opacity-0"
                }`}
                style={{ transitionDelay: isActive ? `${200 + index * 70}ms` : "0ms" }}
              />
            ))}
          </div>
        </div>

        {/* Divider Line */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-border/50 to-transparent mb-6 flex-shrink-0"></div>

        {/* Feedback Text */}
        <div
          className={`flex-1 mb-6 transition-all duration-700 ease-out ${
            isActive ? "translate-y-0 opacity-100" : "translate-y-2 opacity-80"
          }`}
        >
          <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
            {testimonial.feedback}
          </p>
        </div>

        {/* Quote Mark - Subtle */}
        <div
          className={`absolute bottom-4 right-6 transition-all duration-700 pointer-events-none ${
            isActive ? "opacity-10 -rotate-0" : "opacity-[0.04] -rotate-12"
          }`}
        >
          <Quote className="w-20 h-20 text-primary" strokeWidth={1} />
        </div>

        {/* Shine Effect */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-foreground/5 to-transparent"></div>
        </div>
      </div>
    </div>
  );
}
