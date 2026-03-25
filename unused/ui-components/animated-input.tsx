"use client";

import React, { useEffect, useRef, useState } from "react";

interface CredentialInputProps {
  type?: "text" | "password";
  placeholder?: string;
  onSubmit?: (value: string) => void;
  variant?: "default" | "vibrant";
  disabled?: boolean;
  autoFocus?: boolean;
}

export function CredentialInput({
  type = "text",
  placeholder = "",
  onSubmit,
  variant = "default",
  disabled = false,
  autoFocus = false,
}: CredentialInputProps) {
  const [value, setValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && value.trim() && onSubmit) {
      onSubmit(value.trim());
    }
  };

  const borderColor =
    variant === "vibrant"
      ? isFocused
        ? "border-[#2ff3c1]"
        : "border-[#807cff]"
      : isFocused
        ? "border-[#807cff]/60"
        : "border-white/10";

  const shadowStyle =
    variant === "vibrant"
      ? isFocused
        ? "shadow-[0_0_30px_rgba(47,243,193,0.15),0_0_60px_rgba(0,27,250,0.1)]"
        : "shadow-[0_0_20px_rgba(128,124,255,0.1)]"
      : isFocused
        ? "shadow-[0_0_30px_rgba(0,27,250,0.15)]"
        : "shadow-lg";

  return (
    <div
      className={`flex items-center gap-4 px-6 py-4 bg-black/60 backdrop-blur-xl transition-all duration-300 ease-out rounded-full border ${borderColor} ${shadowStyle} ${
        isFocused ? "scale-[1.02]" : ""
      } ${disabled ? "opacity-40 pointer-events-none" : ""}`}
    >
      <div className="relative flex-shrink-0">
        <div
          className={`w-3 h-3 rounded-full ${
            variant === "vibrant"
              ? "bg-[#2ff3c1] shadow-[0_0_10px_rgba(47,243,193,0.5)]"
              : "bg-[#001bfa] shadow-[0_0_10px_rgba(0,27,250,0.5)]"
          }`}
        />
      </div>

      <div className="w-px h-8 bg-white/10" />

      <div className="flex-1 min-w-[300px]">
        <input
          ref={inputRef}
          type={type}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={type === "password" ? "Enter password" : "Enter username"}
          disabled={disabled}
          className="w-full text-lg text-white placeholder-gray-500 bg-transparent border-none outline-none font-light tracking-wide"
        />
      </div>
    </div>
  );
}

export default CredentialInput;
