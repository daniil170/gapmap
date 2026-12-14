"use client";

import { motion } from "framer-motion";

interface BrandLogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export function BrandLogo({
  size = 32,
  animated = false,
  className = "",
}: BrandLogoProps) {
  if (animated) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-label="Gap Map geometric prerequisite graph logo"
      >
        <motion.rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          stroke="var(--border-strong)"
          strokeWidth="2"
          fill="var(--bg-surface)"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />
        <motion.path
          d="M18 18 L32 34 L46 18"
          stroke="var(--text-muted)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.65, delay: 0.25, ease: "easeInOut" }}
        />
        <motion.path
          d="M32 34 L32 48"
          stroke="var(--accent-primary)"
          strokeWidth="2.75"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.7, ease: "easeOut" }}
        />
        <motion.circle
          cx="18"
          cy="18"
          r="5"
          fill="var(--bg-surface)"
          stroke="var(--status-mastered)"
          strokeWidth="2.5"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 20, delay: 0.45 }}
        />
        <motion.circle
          cx="46"
          cy="18"
          r="5"
          fill="var(--bg-surface)"
          stroke="var(--status-suspected)"
          strokeWidth="2.5"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 20, delay: 0.55 }}
        />
        <motion.circle
          cx="32"
          cy="34"
          r="5"
          fill="var(--bg-surface)"
          stroke="var(--accent-primary)"
          strokeWidth="2.5"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 20, delay: 0.75 }}
        />
        <motion.circle
          cx="32"
          cy="48"
          r="6"
          fill="var(--status-gap)"
          stroke="var(--text-primary)"
          strokeWidth="2"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.95 }}
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="Gap Map logo"
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="var(--bg-surface)"
        stroke="var(--border-strong)"
        strokeWidth="2"
      />
      <path
        d="M18 18 L32 34 L46 18"
        stroke="var(--text-muted)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 34 L32 48"
        stroke="var(--accent-primary)"
        strokeWidth="2.75"
        strokeLinecap="round"
      />
      <circle
        cx="18"
        cy="18"
        r="5"
        fill="var(--bg-surface)"
        stroke="var(--status-mastered)"
        strokeWidth="2.5"
      />
      <circle
        cx="46"
        cy="18"
        r="5"
        fill="var(--bg-surface)"
        stroke="var(--status-suspected)"
        strokeWidth="2.5"
      />
      <circle
        cx="32"
        cy="34"
        r="5"
        fill="var(--bg-surface)"
        stroke="var(--accent-primary)"
        strokeWidth="2.5"
      />
      <circle
        cx="32"
        cy="48"
        r="6"
        fill="var(--status-gap)"
        stroke="var(--text-primary)"
        strokeWidth="2"
      />
    </svg>
  );
}
