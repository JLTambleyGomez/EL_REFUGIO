"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import BookingModal from "./BookingModal";

export default function BookNowButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="group/btn relative inline-flex items-center justify-center px-8 py-4 font-bold text-black transition-all duration-200 bg-lime-500 rounded-2xl hover:bg-lime-400"
      >
        BOOK NOW 
        <ArrowRight size={18} className="ml-2 group-hover/btn:translate-x-1 transition-transform" />
      </button>

      <BookingModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}