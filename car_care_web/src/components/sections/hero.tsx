"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
} from "framer-motion";
import Image from "next/image";
import { Download, ChevronDown, Play, ArrowRight } from "lucide-react";

const bgImages = [
  {
    src: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1400",
    alt: "Garage workshop",
  },
  {
    src: "https://images.pexels.com/photos/4439585/pexels-photo-4439585.jpeg?auto=compress&cs=tinysrgb&w=1400",
    alt: "Mechanic at work",
  },
  {
    src: "https://images.unsplash.com/photo-1625047509248-ec889cbff17f?w=1400",
    alt: "Engine close-up",
  },
  {
    src: "https://images.pexels.com/photos/19818792/pexels-photo-19818792.jpeg?auto=compress&cs=tinysrgb&w=1400",
    alt: "Car parts yard",
  },
  {
    src: "https://images.unsplash.com/photo-1615906655593-ad0386982a0f?w=1400",
    alt: "Car service",
  },
];

const rotatingWords = [
  "Gereji Bora",
  "Mafundi Hodari",
  "Vipuri Safi",
  "Vituo vya Mafuta",
  "Msaada wa Dharura",
];

const wordVariants = {
  hidden: { y: "100%", opacity: 0 },
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 200,
      damping: 24,
      delay: i * 0.05,
    },
  }),
};

export function Hero() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  // Mouse parallax for floating elements
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % bgImages.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [nextSlide]);

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % rotatingWords.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      mouseX.set(x);
      mouseY.set(y);
    }
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-screen items-center overflow-hidden"
    >
      {/* Background slideshow with parallax */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={currentIndex}
          className="absolute inset-0 z-0"
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          style={{ y: bgY, scale: bgScale }}
        >
          <Image
            src={bgImages[currentIndex].src}
            alt={bgImages[currentIndex].alt}
            fill
            className="object-cover"
            sizes="100vw"
            priority={currentIndex === 0}
          />
        </motion.div>
      </AnimatePresence>

      {/* Layered overlays for depth */}
      <div className="absolute inset-0 z-[1] bg-brown-900/75" />
      <div className="absolute inset-0 z-[2] bg-gradient-to-r from-brown-900/90 via-brown-900/60 to-brown-900/30" />
      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-brown-900/50 via-transparent to-brown-900/30" />

      {/* Animated mesh gradient overlay */}
      <div className="absolute inset-0 z-[3] opacity-40">
        <motion.div
          className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-gold-500/20 blur-[100px]"
          style={{ x: springX, y: springY }}
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-20 right-0 h-[400px] w-[400px] rounded-full bg-gold-400/15 blur-[80px]"
          style={{
            x: useTransform(springX, (v) => -v * 0.5),
            y: useTransform(springY, (v) => -v * 0.5),
          }}
          animate={{
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        />
        <motion.div
          className="absolute left-1/3 top-1/3 h-[300px] w-[300px] rounded-full bg-brown-700/20 blur-[80px]"
          animate={{
            scale: [1, 0.9, 1.1, 1],
            x: [0, 30, -20, 0],
            y: [0, -20, 30, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Subtle grid pattern */}
      <div className="absolute inset-0 z-[3] bg-grid-pattern bg-grid opacity-[0.03]" />

      {/* Bottom fade to cream */}
      <div className="absolute bottom-0 left-0 right-0 z-[4] h-40 bg-gradient-to-t from-cream via-cream/50 to-transparent" />

      {/* Slide indicators */}
      <div className="absolute bottom-24 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {bgImages.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`rounded-full transition-all duration-500 ${
              i === currentIndex
                ? "h-2 w-10 bg-gold-400"
                : "h-2 w-2 bg-white/30 hover:bg-white/50"
            }`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Main content with scroll parallax */}
      <motion.div
        className="relative z-10 mx-auto max-w-7xl px-4 py-32 sm:px-6 lg:px-8"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <div className="max-w-3xl">
          {/* Animated badge */}
          <motion.div
            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
          >
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-5 py-2 text-xs font-medium text-gold-300 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-400" />
              </span>
              Jukwaa la Huduma za Magari #1 Tanzania
            </span>
          </motion.div>

          {/* Main headline with word-by-word reveal */}
          <div className="mb-6">
            <motion.h1
              className="font-heading text-4xl font-extrabold leading-[1.05] text-white sm:text-5xl md:text-6xl lg:text-7xl"
              initial="hidden"
              animate="visible"
            >
              {"Gari Lako,".split(" ").map((word, i) => (
                <span key={i} className="inline-block overflow-hidden mr-[0.2em]">
                  <motion.span
                    className="inline-block"
                    custom={i}
                    variants={wordVariants}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
              <br />
              <span className="inline-block overflow-hidden">
                <motion.span
                  className="inline-block gradient-text-animated"
                  custom={2}
                  variants={wordVariants}
                >
                  Huduma Bora
                </motion.span>
              </span>
            </motion.h1>
          </div>

          {/* Subtitle */}
          <motion.p
            className="mb-3 text-lg font-medium text-white/70 sm:text-xl md:text-2xl"
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 24,
              delay: 0.25,
            }}
          >
            Pata{" "}
            <AnimatePresence mode="wait">
              <motion.span
                key={wordIndex}
                className="inline-block text-gold-300"
                initial={{ y: 20, opacity: 0, filter: "blur(4px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -20, opacity: 0, filter: "blur(4px)" }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 30,
                }}
              >
                {rotatingWords[wordIndex]}
              </motion.span>
            </AnimatePresence>
          </motion.p>

          <motion.p
            className="mb-10 max-w-xl text-base leading-relaxed text-white/50 sm:text-lg"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 24,
              delay: 0.35,
            }}
          >
            Pata karakana bora, mafundi wa kuaminika, na vipuri vya ubora wa
            hali ya juu. Yote katika programu moja.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col gap-4 sm:flex-row sm:items-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 24,
              delay: 0.45,
            }}
          >
            <motion.button
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-gold-gradient px-8 py-4 font-heading text-base font-semibold text-white shadow-lg shadow-gold-500/25"
            >
              {/* Shimmer effect */}
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
              <Download className="relative h-5 w-5" />
              <span className="relative">Pakua Sasa</span>
            </motion.button>

            <motion.a
              href="#huduma"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="group inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/5 px-8 py-4 font-heading text-base font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors group-hover:bg-white/20">
                <Play className="h-3.5 w-3.5 fill-white" />
              </div>
              Gundua Huduma
              <ArrowRight className="h-4 w-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
            </motion.a>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            className="mt-14 flex flex-wrap items-center gap-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {[
                  { initials: "JM", bg: "bg-gold-500" },
                  { initials: "AK", bg: "bg-brown-700" },
                  { initials: "HR", bg: "bg-gold-400" },
                  { initials: "SM", bg: "bg-brown-800" },
                ].map((user, i) => (
                  <div
                    key={i}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-brown-900/50 ${user.bg} text-[10px] font-bold text-white`}
                  >
                    {user.initials}
                  </div>
                ))}
              </div>
              <div>
                <p className="text-sm font-semibold text-white/80">10,000+</p>
                <p className="text-xs text-white/40">Watumiaji</p>
              </div>
            </div>

            <div className="h-8 w-px bg-white/10" />

            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className="h-4 w-4 fill-gold-400"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <div>
                <p className="text-sm font-semibold text-white/80">4.8/5</p>
                <p className="text-xs text-white/40">Ukadiriaji</p>
              </div>
            </div>

            <div className="hidden h-8 w-px bg-white/10 sm:block" />

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-white/80">500+</p>
              <p className="text-xs text-white/40">Karakana</p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <motion.div
          className="flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="text-[10px] font-medium uppercase tracking-widest text-white/30">
            Scroll
          </span>
          <div className="flex h-8 w-5 items-start justify-center rounded-full border border-white/20 p-1">
            <motion.div
              className="h-1.5 w-1.5 rounded-full bg-gold-400"
              animate={{ y: [0, 10, 0] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
