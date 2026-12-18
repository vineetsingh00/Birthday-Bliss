import React from "react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
}

export function GlassCard({
  children,
  className = "",
  glow = true,
}: GlassCardProps) {
  return (
    <div
      className={`glass-panel relative rounded-2xl sm:rounded-3xl ${
        glow
          ? "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-gradient-to-br before:from-white/[0.09] before:via-transparent before:to-transparent"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
