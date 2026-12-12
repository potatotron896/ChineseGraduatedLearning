import React from "react";
import Link from "next/link";
import { RegisteredUsersCounter } from "@/components/RegisteredUsersCounter";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/60 text-xs text-muted">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
        <p className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
          <span>
            <span className="font-zh font-medium text-ink">文读</span>{" "}
            <span>WenDu — Leitura Graduada de Mandarim HSK 3.0</span>
          </span>
          <span className="text-border">·</span>
          <Link
            href="/qualidade"
            className="text-muted hover:text-jade underline underline-offset-4 decoration-border hover:decoration-jade transition-colors"
          >
            Qualidade &amp; Evals
          </Link>
          <RegisteredUsersCounter variant="footer" />
        </p>
        <p>
          Desenvolvido por{" "}
          <a
            href="https://www.linkedin.com/in/marlon-vicente97/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-ink hover:text-jade underline underline-offset-4 decoration-border hover:decoration-jade transition-colors"
          >
            Marlon Vicente
          </a>
        </p>
      </div>
    </footer>
  );
}

