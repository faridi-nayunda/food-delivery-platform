"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  Download,
  LogIn,
  ChevronDown,
  Wrench,
  Fuel,
  User,
  ShoppingBag,
  Car,
  AlertTriangle,
  Map,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileMenu } from "./mobile-menu";

const hudumaServices = [
  {
    href: "/huduma/ramani",
    icon: Map,
    title: "Ramani ya Huduma",
    subtitle: "Interactive Service Map",
    description: "Tazama huduma zote kwenye ramani",
    color: "from-gold-500 to-gold-400",
    iconBg: "bg-gold-500/15 text-gold-500",
  },
  {
    href: "/huduma/gereji",
    icon: Wrench,
    title: "Gereji",
    subtitle: "Garages",
    description: "Karakana bora karibu nawe",
    color: "from-brown-700 to-brown-600",
    iconBg: "bg-brown-700/15 text-brown-700",
  },
  {
    href: "/huduma/vituo",
    icon: Fuel,
    title: "Vituo vya Mafuta",
    subtitle: "Fuel & Charging",
    description: "Petroli, CNG, na EV charging",
    color: "from-success to-green-400",
    iconBg: "bg-success/15 text-success",
  },
  {
    href: "/huduma/mafundi",
    icon: User,
    title: "Mafundi",
    subtitle: "Mechanics",
    description: "Mafundi wenye ujuzi mkubwa",
    color: "from-info to-blue-400",
    iconBg: "bg-info/15 text-info",
  },
  {
    href: "/huduma/soko",
    icon: ShoppingBag,
    title: "Soko la Vipuri",
    subtitle: "Spare Parts",
    description: "Vipuri vya bei nzuri",
    color: "from-warning to-amber-400",
    iconBg: "bg-warning/15 text-warning",
  },
  {
    href: "/huduma/magari",
    icon: Car,
    title: "Magari ya Kuuza",
    subtitle: "Car Yards",
    description: "Magari yanayouzwa sasa",
    color: "from-brown-800 to-brown-600",
    iconBg: "bg-brown-800/15 text-brown-800",
  },
  {
    href: "/huduma/dharura",
    icon: AlertTriangle,
    title: "Dharura",
    subtitle: "Breakdown SOS",
    description: "Msaada wa haraka 24/7",
    color: "from-error to-red-400",
    iconBg: "bg-error/15 text-error",
  },
];

const navLinks = [
  { href: "#kuhusu", label: "Kuhusu" },
  { href: "#maswali", label: "Maswali" },
  { href: "#wasiliana", label: "Wasiliana" },
];

export function Header() {
  const pathname = usePathname();
  const isInternalPage = pathname !== "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const opaque = isScrolled || isInternalPage;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setIsMegaOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMegaEnter = () => {
    clearTimeout(timeoutRef.current);
    setIsMegaOpen(true);
  };

  const handleMegaLeave = () => {
    timeoutRef.current = setTimeout(() => setIsMegaOpen(false), 200);
  };

  return (
    <>
      <header
        className={`
          fixed left-0 right-0 top-0 z-[1000]
          transition-all duration-300 ease-in-out
          ${
            opaque || isMegaOpen
              ? "border-b border-white/20 bg-white/95 py-3 shadow-lg backdrop-blur-lg"
              : "bg-transparent py-5"
          }
        `}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center">
            <Image
              src="/images/logo.png"
              alt="Car Care TZ"
              width={140}
              height={56}
              className={`
                h-10 w-auto transition-all duration-300
                ${opaque || isMegaOpen ? "" : "brightness-0 invert"}
              `}
              priority
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-8 md:flex">
            {/* Huduma mega trigger */}
            <div
              ref={megaRef}
              onMouseEnter={handleMegaEnter}
              onMouseLeave={handleMegaLeave}
            >
              <button
                onClick={() => setIsMegaOpen(!isMegaOpen)}
                className={`
                  flex items-center gap-1 font-heading text-sm font-semibold
                  transition-colors duration-200
                  ${
                    opaque || isMegaOpen
                      ? "text-brown-700 hover:text-gold-500"
                      : "text-white/80 hover:text-white"
                  }
                  ${pathname.startsWith("/huduma") ? "!text-gold-500" : ""}
                `}
              >
                Huduma
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    isMegaOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Mega Menu Panel */}
              <AnimatePresence>
                {isMegaOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="fixed left-0 right-0 top-full z-50 border-t border-offWhite bg-white shadow-2xl"
                  >
                    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h3 className="font-heading text-lg font-bold text-brown-900">
                            Huduma Zetu
                          </h3>
                          <p className="text-xs text-brown-500">
                            Gundua huduma zote za magari
                          </p>
                        </div>
                        <Link
                          href="/huduma"
                          onClick={() => setIsMegaOpen(false)}
                          className="flex items-center gap-1 text-sm font-semibold text-gold-500 transition-colors hover:text-gold-400"
                        >
                          Tazama Zote
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>

                      <div className="grid grid-cols-4 gap-3 lg:grid-cols-7">
                        {hudumaServices.map((service, i) => (
                          <motion.div
                            key={service.href}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.04, duration: 0.25 }}
                          >
                            <Link
                              href={service.href}
                              onClick={() => setIsMegaOpen(false)}
                              className="group flex flex-col items-center rounded-xl p-4 text-center transition-all duration-200 hover:bg-offWhite"
                            >
                              <div
                                className={`flex h-12 w-12 items-center justify-center rounded-xl ${service.iconBg} transition-transform duration-200 group-hover:scale-110`}
                              >
                                <service.icon className="h-6 w-6" />
                              </div>
                              <h4 className="mt-2.5 font-heading text-sm font-bold text-brown-900">
                                {service.title}
                              </h4>
                              <p className="mt-0.5 text-[10px] text-brown-500">
                                {service.subtitle}
                              </p>
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navLinks.map((link) => (
              <a
                key={link.href}
                href={isInternalPage ? `/${link.href}` : link.href}
                className={`
                  font-heading text-sm font-semibold
                  transition-colors duration-200
                  ${
                    opaque || isMegaOpen
                      ? "text-brown-700 hover:text-gold-500"
                      : "text-white/80 hover:text-white"
                  }
                `}
              >
                {link.label}
              </a>
            ))}

            <Link href="/portal/login">
              <Button variant="outlined" size="sm">
                <LogIn className="h-3.5 w-3.5" />
                Portal
              </Button>
            </Link>

            <Button variant="primary" size="sm">
              <Download className="h-3.5 w-3.5" />
              Pakua Sasa
            </Button>
          </nav>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className={`
              rounded-lg p-2 md:hidden
              ${
                opaque
                  ? "text-brown-800 hover:bg-offWhite"
                  : "text-white hover:bg-white/10"
              }
              transition-colors duration-200
            `}
            aria-label="Fungua menyu"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </header>

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
}
