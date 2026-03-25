"use client";

import { useState, useEffect, useRef } from "react";

interface TextScrambleProps {
  text: string;
  className?: string;
}

export default function TextScramble({ text, className }: TextScrambleProps) {
  const [display, setDisplay] = useState(text);
  const [phase, setPhase] = useState<"visible" | "blurring" | "entering">("visible");
  const prevRef = useRef(text);

  useEffect(() => {
    if (text === prevRef.current) return;
    prevRef.current = text;

    // Phase 1: blur out old text
    setPhase("blurring");

    const t1 = setTimeout(() => {
      // Phase 2: swap text while blurred, then sharpen in
      setDisplay(text);
      setPhase("entering");
    }, 400);

    const t2 = setTimeout(() => {
      setPhase("visible");
    }, 900);

    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [text]);

  return (
    <span
      className={`${className || ""} dp-blur-text ${
        phase === "blurring" ? "dp-blur-out" :
        phase === "entering" ? "dp-blur-in" : ""
      }`}
    >
      {display}
    </span>
  );
}
