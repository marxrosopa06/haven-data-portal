"use client";

import React from "react";
import { motion } from "framer-motion";
import { Boxes } from "@/components/ui/background-boxes";

function WindowGridLogo({ size = 64 }: { size?: number }) {
  const gap = size * 0.08;
  const cell = (size - gap) / 2;
  return (
    <div style={{ width: size, height: size, display: "grid", gridTemplateColumns: `${cell}px ${cell}px`, gap, borderRadius: size * 0.15 }}>
      <div style={{ background: "#E8856E", borderRadius: size * 0.08 }} />
      <div style={{ background: "#F4C67A", borderRadius: size * 0.08 }} />
      <div style={{ background: "#7BC5A3", borderRadius: size * 0.08 }} />
      <div style={{ background: "#3D3D3D", borderRadius: size * 0.08 }} />
    </div>
  );
}

export default function LandingPage({
  onEnter,
}: {
  onEnter?: () => void;
}) {
  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#1A1A1A] flex items-center justify-center">
      {/* Background grid */}
      <div className="absolute inset-0 w-full h-full z-0">
        <Boxes />
      </div>

      {/* Radial mask overlay */}
      <div className="absolute inset-0 w-full h-full bg-[#1A1A1A] z-10 [mask-image:radial-gradient(ellipse_600px_400px_at_center,transparent_30%,black)] pointer-events-none" />

      {/* Subtle gradient glow */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(232,133,110,0.06)_0%,transparent_70%)]" />
      </div>

      {/* Logo + text */}
      <motion.div
        className="absolute z-30 cursor-pointer flex flex-col items-center gap-4"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onEnter}
      >
        <div className="relative">
          <WindowGridLogo size={64} />

          {/* Pulsing ring */}
          <motion.div
            className="absolute -inset-3 rounded-[18px] border border-[#E8856E]/30"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.3, 0, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <div className="text-center">
          <div className="text-white/90 text-lg font-medium tracking-wide" style={{ fontFamily: "'Raleway', sans-serif" }}>
            Haven Home
          </div>
          <div className="text-white/30 text-[10px] tracking-[0.2em] uppercase mt-1">
            Data Portal
          </div>
        </div>
      </motion.div>

      {/* Click hint */}
      <motion.p
        className="absolute z-20 text-white/30 text-xs tracking-[0.3em] uppercase font-light"
        style={{ bottom: "calc(50% - 110px)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
      >
        Click to access the Data Portal
      </motion.p>

      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E8856E]/30 to-transparent z-20" />
    </div>
  );
}
