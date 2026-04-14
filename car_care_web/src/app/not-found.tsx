import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center bg-cream">
      <div className="mb-8">
        <span className="font-heading text-8xl font-extrabold bg-gold-gradient bg-clip-text text-transparent sm:text-9xl">
          404
        </span>
      </div>

      <h1 className="mb-4 font-heading text-3xl font-bold text-brown-900 sm:text-4xl">
        Ukurasa Haujapatikana
      </h1>

      <p className="mb-8 max-w-md text-lg text-brown-600">
        Samahani, ukurasa unaoutafuta haupo. Labda umefutwa au anuani si sahihi.
      </p>

      <p className="mb-8 text-sm text-brown-500">
        Sorry, the page you are looking for does not exist.
      </p>

      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-full bg-gold-gradient px-8 py-3 font-heading text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:shadow-gold-glow"
      >
        Rudi Nyumbani
      </Link>
    </div>
  );
}
