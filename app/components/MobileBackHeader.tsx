"use client";

import Link from "next/link";

interface MobileBackHeaderProps {
  title?: string;
  backHref?: string;
  backLabel?: string;
}

export default function MobileBackHeader({
  title,
  backHref = "/more",
  backLabel = "Más",
}: MobileBackHeaderProps) {
  return (
    <div className="mb-4 flex items-center justify-between lg:hidden">
      <Link
        href={backHref}
        prefetch={true}
        className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3.5 py-2 text-xs font-semibold text-zinc-200 active:scale-95 transition-transform"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
        {backLabel}
      </Link>
      {title && (
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          {title}
        </span>
      )}
    </div>
  );
}
