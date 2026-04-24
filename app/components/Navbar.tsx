"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, Leaf } from "lucide-react";
import Image from "next/image";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Efecto para cambiar el fondo al hacer scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Rooms", href: "/rooms" },
    { name: "Services", href: "/services" },
    { name: "Sustainability & Art", href: "/purpose" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${
      isScrolled ? "bg-black/80 backdrop-blur-md shadow-sm py-4" : "bg-transparent py-6"
    }`}>
      <div className="max-w-7xl mx-auto px-6 h-10 flex justify-between items-center">
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-2 group">
        <Image src="/logo-transparente.png" alt="Ecohotel El Refugio" width={100} height={30} />
          <span className={`font-bold tracking-tighter text-xl ${
            isScrolled ? "text-zinc-100" : "text-white"
          }`}>
            EL REFUGIO
          </span>
        </Link>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-green-500 ${
                isScrolled ? "text-zinc-100" : "text-zinc-100"
              }`}
            >
              {link.name}
            </Link>
          ))}
          <button className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-lg shadow-green-900/20">
            BOOK NOW
          </button>
        </div>

        {/* MOBILE TOGGLE */}
        <button 
          className="md:hidden"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? (
            <X className={isScrolled ? "text-zinc-900" : "text-white"} />
          ) : (
            <Menu className={isScrolled ? "text-zinc-900" : "text-white"} />
          )}
        </button>
      </div>

      {/* MOBILE MENU */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-white border-t border-zinc-100 p-6 flex flex-col gap-4 md:hidden shadow-xl animate-in slide-in-from-top">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-zinc-600 font-medium py-2 border-b border-zinc-50"
            >
              {link.name}
            </Link>
          ))}
          <button className="w-full bg-green-600 text-white py-3 rounded-xl font-bold mt-2">
            BOOK NOW
          </button>
        </div>
      )}
    </nav>
  );
}