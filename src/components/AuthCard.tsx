import Link from "next/link";
import type { ReactNode } from "react";

export function AuthCard({
  title,
  subtitle,
  footer,
  children,
}: {
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-7 shadow-[0_30px_90px_rgba(10,24,48,0.12)]">
        <div>
          <Link href="/" className="text-xs opacity-70 no-underline">
            ← Back to home
          </Link>
          <h1 className="mt-4 text-3xl font-[family-name:var(--font-display)] tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-sm opacity-75">{subtitle}</p>
        </div>
        <div className="mt-6">{children}</div>
        <div className="mt-6 text-sm opacity-80">{footer}</div>
      </div>
    </div>
  );
}
