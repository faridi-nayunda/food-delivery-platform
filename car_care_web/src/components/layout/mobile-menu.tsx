"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  X,
  Download,
  LogIn,
  Wrench,
  Fuel,
  User,
  ShoppingBag,
  Car,
  AlertTriangle,
  Map,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const hudumaServices = [
  { href: "/huduma/ramani", icon: Map, label: "Ramani", color: "bg-gold-500/15 text-gold-500" },
  { href: "/huduma/gereji", icon: Wrench, label: "Gereji", color: "bg-brown-700/15 text-brown-700" },
  { href: "/huduma/vituo", icon: Fuel, label: "Vituo", color: "bg-success/15 text-success" },
  { href: "/huduma/mafundi", icon: User, label: "Mafundi", color: "bg-info/15 text-info" },
  { href: "/huduma/soko", icon: ShoppingBag, label: "Soko", color: "bg-warning/15 text-warning" },
  { href: "/huduma/magari", icon: Car, label: "Magari", color: "bg-brown-800/15 text-brown-800" },
  { href: "/huduma/dharura", icon: AlertTriangle, label: "Dharura", color: "bg-error/15 text-error" },
];

const navLinks = [
  { href: "#kuhusu", label: "Kuhusu" },
  { href: "#maswali", label: "Maswali" },
  { href: "#wasiliana", label: "Wasiliana" },
];

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const pathname = usePathname();
  const isInternalPage = pathname !== "/";

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-brown-900/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-50 flex h-full w-[320px] max-w-[90vw] flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-offWhite p-4">
              <Image
                src="/images/logo.png"
                alt="Car Care TZ"
                width={120}
                height={48}
                className="h-8 w-auto"
              />
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-brown-600 transition-colors hover:bg-offWhite hover:text-brown-900"
                aria-label="Funga menyu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <nav className="flex-1 overflow-y-auto px-4 py-5">
              {/* Huduma visual grid */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-brown-500">
                    Huduma
                  </h3>
                  <Link
                    href="/huduma"
                    onClick={onClose}
                    className="text-xs font-semibold text-gold-500"
                  >
                    Zote &rarr;
                  </Link>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {hudumaServices.map((service, i) => (
                    <motion.div
                      key={service.href}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.12 + i * 0.04 }}
                    >
                      <Link
                        href={service.href}
                        onClick={onClose}
                        className="group flex flex-col items-center rounded-xl p-2.5 transition-all duration-200 hover:bg-offWhite"
                      >
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ${service.color} transition-transform group-hover:scale-110`}
                        >
                          <service.icon className="h-5 w-5" />
                        </div>
                        <span className="mt-1.5 text-[10px] font-semibold text-brown-700">
                          {service.label}
                        </span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Divider */}
              <div className="my-5 border-t border-offWhite" />

              {/* Other nav links */}
              <ul className="space-y-1">
                {navLinks.map((link, index) => (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                  >
                    <a
                      href={isInternalPage ? `/${link.href}` : link.href}
                      onClick={onClose}
                      className="block rounded-lg px-4 py-3 font-heading text-base font-semibold text-brown-800 transition-colors hover:bg-offWhite hover:text-gold-500"
                    >
                      {link.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            {/* CTA */}
            <div className="space-y-3 border-t border-offWhite p-4">
              <Link href="/portal/login" onClick={onClose}>
                <Button variant="outlined" size="lg" fullWidth>
                  <LogIn className="h-4 w-4" />
                  Ingia Portal
                </Button>
              </Link>
              <Button variant="primary" size="lg" fullWidth>
                <Download className="h-4 w-4" />
                Pakua Sasa
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
