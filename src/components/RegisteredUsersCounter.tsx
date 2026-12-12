"use client";

import React, { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { useUser } from "@/context/UserContext";

interface RegisteredUsersCounterProps {
  variant?: "pill" | "footer";
}

export function RegisteredUsersCounter({
  variant = "pill",
}: RegisteredUsersCounterProps) {
  const { profile } = useUser();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetch("/api/stats/users", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.ok && typeof data.count === "number") {
          setCount(data.count);
        }
      })
      .catch(() => {
        // Falha silenciosa para não poluir a interface se o banco estiver offline
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [profile.username]);

  if (count === null) {
    if (variant === "pill") {
      return (
        <span
          aria-hidden="true"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border text-muted text-[11px] sm:text-xs font-medium animate-pulse"
        >
          <Users className="w-3.5 h-3.5 opacity-60" />
          <span className="w-24 h-3 rounded bg-border/60" />
        </span>
      );
    }
    return null;
  }

  const formatted = new Intl.NumberFormat("pt-BR").format(count);
  const label = count === 1 ? "pessoa cadastrada" : "pessoas cadastradas";

  if (variant === "footer") {
    return (
      <>
        <span className="text-border" aria-hidden="true">
          ·
        </span>
        <span
          className="inline-flex items-center gap-1 text-muted"
          title="Total de pessoas cadastradas no WenDu"
        >
          <Users className="w-3.5 h-3.5 text-jade shrink-0" />
          <span>
            <strong className="font-mono font-medium text-ink tabular-nums">
              {formatted}
            </strong>{" "}
            {label}
          </span>
        </span>
      </>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border text-muted text-[11px] sm:text-xs font-medium"
      title="Total de pessoas cadastradas no WenDu"
    >
      <Users className="w-3.5 h-3.5 text-jade shrink-0" />
      <span>
        <strong className="font-mono font-semibold text-ink tabular-nums">
          {formatted}
        </strong>{" "}
        {label}
      </span>
    </div>
  );
}
