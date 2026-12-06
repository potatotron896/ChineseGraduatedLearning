"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface GoldBadgeProps {
  balance: number;
  href?: string;
  compact?: boolean;
  className?: string;
}

export function GoldBadge({
  balance,
  href = "/loja",
  compact = false,
  className = "",
}: GoldBadgeProps) {
  const [displayBalance, setDisplayBalance] = useState(balance);
  const prevBalanceRef = useRef(balance);

  useEffect(() => {
    const startVal = prevBalanceRef.current;
    const endVal = balance;
    prevBalanceRef.current = balance;

    if (startVal === endVal) {
      setDisplayBalance(endVal);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDisplayBalance(endVal);
      return;
    }

    const duration = 380;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayBalance(Math.round(startVal + (endVal - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [balance]);

  const formatted = displayBalance.toLocaleString("pt-BR");

  const content = (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-ginkgo/35 bg-ginkgo-soft text-ginkgo font-mono font-semibold tabular-nums transition-colors hover:border-ginkgo ${
        compact ? "px-2 py-1 text-xs" : "px-2.5 py-1 text-xs sm:text-[13px]"
      } ${className}`}
      title={`Saldo: ${formatted} Ouro (金币) · Abrir Loja`}
    >
      <span className="font-zh text-[13px] leading-none" aria-hidden="true">
        金
      </span>
      <span>{formatted}</span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label={`Saldo de ${formatted} ouro. Abrir loja`}>
      {content}
    </Link>
  );
}
