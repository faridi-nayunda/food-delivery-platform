import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
} from "lucide-react";

const serviceLinks = [
  { label: "Gereji", href: "/huduma/gereji" },
  { label: "Vituo vya Mafuta", href: "/huduma/vituo" },
  { label: "Mafundi", href: "/huduma/mafundi" },
  { label: "Soko la Vipuri", href: "/huduma/soko" },
  { label: "Magari ya Kuuza", href: "/huduma/magari" },
  { label: "Msaada wa Dharura", href: "/huduma/dharura" },
];

const companyLinks = [
  { label: "Kuhusu Sisi", href: "/#kuhusu" },
  { label: "Portal ya Biashara", href: "/portal/login" },
  { label: "Fanya Kazi Nasi", href: "#" },
  { label: "Sera ya Faragha", href: "#" },
  { label: "Masharti ya Matumizi", href: "#" },
];

const socialLinks = [
  { icon: Facebook, href: "#", label: "Facebook" },
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Youtube, href: "#", label: "Youtube" },
];

export function Footer() {
  return (
    <footer id="wasiliana" className="bg-brown-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <a href="/" className="mb-4 inline-block">
              <Image
                src="/images/logo.png"
                alt="Car Care TZ"
                width={140}
                height={56}
                className="h-10 w-auto brightness-0 invert"
              />
            </a>
            <p className="mb-6 text-sm leading-relaxed text-brown-500">
              Jukwaa bora la huduma za magari Tanzania. Tunakuunganisha na
              karakana, mafundi, na vipuri bora kwa urahisi na usalama.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white/70 transition-all duration-200 hover:bg-gold-500 hover:text-white"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Huduma (Services) */}
          <div>
            <h3 className="mb-4 font-heading text-sm font-bold uppercase tracking-wider text-gold-400">
              Huduma
            </h3>
            <ul className="space-y-3">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-brown-500 transition-colors duration-200 hover:text-gold-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Kampuni (Company) */}
          <div>
            <h3 className="mb-4 font-heading text-sm font-bold uppercase tracking-wider text-gold-400">
              Kampuni
            </h3>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-brown-500 transition-colors duration-200 hover:text-gold-400"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Wasiliana (Contact) */}
          <div>
            <h3 className="mb-4 font-heading text-sm font-bold uppercase tracking-wider text-gold-400">
              Wasiliana
            </h3>
            <ul className="space-y-4">
              <li>
                <a
                  href="mailto:habari@carcaretz.co.tz"
                  className="flex items-center gap-3 text-sm text-brown-500 transition-colors duration-200 hover:text-gold-400"
                >
                  <Mail className="h-4 w-4 flex-shrink-0 text-gold-500" />
                  habari@carcaretz.co.tz
                </a>
              </li>
              <li>
                <a
                  href="tel:+255221234567"
                  className="flex items-center gap-3 text-sm text-brown-500 transition-colors duration-200 hover:text-gold-400"
                >
                  <Phone className="h-4 w-4 flex-shrink-0 text-gold-500" />
                  +255 22 123 4567
                </a>
              </li>
              <li>
                <div className="flex items-start gap-3 text-sm text-brown-500">
                  <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold-500" />
                  <span>
                    Dar es Salaam,
                    <br />
                    Tanzania
                  </span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-white/10 pt-8 text-center">
          <p className="text-sm text-brown-500">
            &copy; 2026 Car Care TZ. Haki zote zimehifadhiwa.
          </p>
        </div>
      </div>
    </footer>
  );
}
