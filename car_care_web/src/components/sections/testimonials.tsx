"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { Marquee } from "@/components/ui/marquee";

interface Testimonial {
  name: string;
  location: string;
  role: string;
  initials: string;
  rating: number;
  textSw: string;
  avatarBg: string;
}

const testimonials: Testimonial[] = [
  {
    name: "Juma M.",
    location: "Dar es Salaam",
    role: "Mmiliki wa Gari",
    initials: "JM",
    rating: 5,
    textSw:
      "Car Care TZ imenisaidia kupata fundi wa kuaminika kwa gari langu. Zamani nilikuwa nikitumia muda mwingi kutafuta karakana nzuri, lakini sasa kila kitu kiko kwenye programu moja.",
    avatarBg: "bg-gold-500",
  },
  {
    name: "Amina K.",
    location: "Arusha",
    role: "Mmiliki wa Karakana",
    initials: "AK",
    rating: 5,
    textSw:
      "Tangu nianze kutumia Car Care TZ kusimamia karakana yangu, wateja wameongezeka maradufu. Programu hii imerahisisha sana utaratibu wa kupokea na kusimamia kazi.",
    avatarBg: "bg-brown-700",
  },
  {
    name: "Hassan R.",
    location: "Dodoma",
    role: "Mmiliki wa Yard",
    initials: "HR",
    rating: 5,
    textSw:
      "Kama mmiliki wa yard, Car Care TZ imenipa fursa ya kuuza vipuri kwa wateja wengi zaidi. Sasa naweza kufikia wateja kutoka mikoa mingine bila wasiwasi.",
    avatarBg: "bg-gold-400",
  },
  {
    name: "Salome P.",
    location: "Mwanza",
    role: "Mmiliki wa Gari",
    initials: "SP",
    rating: 5,
    textSw:
      "Nilipatwa na tatizo la gari usiku na kupitia Car Care TZ nikapata msaada wa dharura kwa dakika 20 tu. Huduma bora ya kipekee!",
    avatarBg: "bg-error",
  },
  {
    name: "David N.",
    location: "Dar es Salaam",
    role: "Fundi",
    initials: "DN",
    rating: 5,
    textSw:
      "Kupitia Car Care TZ nimeweza kuongeza wateja wangu na kujenga sifa yangu. Sasa ninapata kazi mara kwa mara na mapato yangu yameongezeka.",
    avatarBg: "bg-info",
  },
  {
    name: "Fatma A.",
    location: "Tanga",
    role: "Mmiliki wa Gari",
    initials: "FA",
    rating: 5,
    textSw:
      "Bei za huduma ziko wazi na unaweza kulinganisha kabla ya kuchagua. Sipotezi tena muda wala pesa kwa kubahatisha karakana.",
    avatarBg: "bg-success",
  },
];

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <div className="group w-[340px] flex-shrink-0 rounded-2xl border border-brown-900/5 bg-white p-6 shadow-card-default transition-all duration-300 hover:shadow-hover-lift hover:-translate-y-1">
      {/* Quote */}
      <Quote className="mb-4 h-8 w-8 text-gold-200" />

      {/* Text */}
      <p className="mb-6 text-sm leading-relaxed text-brown-700">
        &ldquo;{testimonial.textSw}&rdquo;
      </p>

      {/* Author */}
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full ${testimonial.avatarBg} text-xs font-bold text-white`}
        >
          {testimonial.initials}
        </div>
        <div className="flex-1">
          <p className="font-heading text-sm font-bold text-brown-900">
            {testimonial.name}
          </p>
          <p className="text-xs text-brown-500">
            {testimonial.role} &middot; {testimonial.location}
          </p>
        </div>
        <div className="flex gap-0.5">
          {[...Array(testimonial.rating)].map((_, i) => (
            <Star
              key={i}
              className="h-3.5 w-3.5 fill-gold-400 text-gold-400"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Testimonials() {
  const firstRow = testimonials.slice(0, 3);
  const secondRow = testimonials.slice(3, 6);

  return (
    <section className="relative overflow-hidden bg-cream py-20 sm:py-24 lg:py-32">
      {/* Background */}
      <div className="absolute inset-0 bg-mesh-gradient opacity-50" />

      <div className="relative">
        {/* Section heading */}
        <motion.div
          className="container-max mb-14 px-4 text-center sm:px-6 lg:px-8"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
        >
          <span className="mb-3 inline-block font-heading text-xs font-semibold uppercase tracking-widest text-gold-500">
            Wanachosema Watumiaji
          </span>
          <h2 className="mb-4 font-heading text-3xl font-bold text-brown-900 sm:text-4xl lg:text-5xl">
            Maoni ya{" "}
            <span className="gradient-text-animated">Watumiaji Wetu</span>
          </h2>
          <p className="mx-auto max-w-xl text-base text-brown-600">
            Soma jinsi Car Care TZ inavyobadilisha maisha ya madereva na
            wafanyabiashara wa magari Tanzania.
          </p>
        </motion.div>

        {/* Marquee rows */}
        <div className="space-y-5">
          <Marquee speed={30} pauseOnHover>
            {firstRow.map((t) => (
              <TestimonialCard key={t.initials} testimonial={t} />
            ))}
          </Marquee>

          <Marquee speed={35} reverse pauseOnHover>
            {secondRow.map((t) => (
              <TestimonialCard key={t.initials} testimonial={t} />
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
