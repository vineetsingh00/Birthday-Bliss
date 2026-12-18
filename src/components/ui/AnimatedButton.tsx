"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

interface AnimatedButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "gold" | "ghost";
  size?: "md" | "lg";
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function AnimatedButton({
  children,
  onClick,
  type = "button",
  variant = "primary",
  size = "lg",
  disabled = false,
  className = "",
  ariaLabel,
}: AnimatedButtonProps) {
  const prefersReduced = useReducedMotion();

  const variantClasses: Record<NonNullable<AnimatedButtonProps["variant"]>, string> = {
    primary:
      "bg-gradient-to-r from-[var(--accent-primary)] via-[#9A4CE0] to-[var(--accent-rose)] text-white shadow-[0_12px_32px_-8px_var(--shadow-glow)] border border-white/20",
    gold: "bg-gradient-to-r from-[#E6B85C] via-[var(--accent-gold)] to-[#F7E3AF] text-[#150E24] font-semibold shadow-[0_12px_30px_-8px_rgba(244,213,141,0.45)] border border-white/40",
    secondary:
      "bg-white/[0.07] hover:bg-white/[0.12] text-white border border-[var(--border-glow)] backdrop-blur-md",
    ghost:
      "bg-transparent hover:bg-white/[0.08] text-white/90 border border-white/15",
  };

  const sizeClasses: Record<NonNullable<AnimatedButtonProps["size"]>, string> = {
    md: "min-h-[44px] px-5 py-2.5 text-sm",
    lg: "min-h-[52px] px-7 py-3.5 text-sm sm:text-base",
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      whileHover={prefersReduced || disabled ? undefined : { scale: 1.02, y: -1 }}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 380, damping: 24 }}
      className={`group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full font-medium tracking-wide transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-gold)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}
