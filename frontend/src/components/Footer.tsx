import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-8 mt-auto w-full relative z-20">
      <div className="mx-auto px-6 md:px-20 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <img
            src="/photo.png"
            alt="NIAT Tech Club"
            className="h-8 object-contain mix-blend-multiply opacity-50 grayscale hover:grayscale-0 transition-all"
            loading="lazy"
            decoding="async"
          />
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <span className="text-gray-600 font-semibold text-sm">© 2026 NIAT Tech Club</span>
            <span className="text-gray-300 hidden md:inline">•</span>
            <Link to="/" className="text-gray-600 hover:text-gray-600 font-medium text-sm transition-colors">Home</Link>
            <span className="text-gray-300 hidden md:inline">•</span>
            <a href="mailto:hello@niat.me" className="text-gray-600 hover:text-gray-600 font-medium text-sm transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
