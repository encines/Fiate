"use client";

import Link from "next/link";

interface ProfileAvatarLinkProps {
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  className?: string;
}

export default function ProfileAvatarLink({
  name,
  email,
  avatarUrl,
  className = "flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-orange-500 text-sm font-bold text-white shadow-lg shadow-orange-500/20 ring-2 ring-zinc-800",
}: ProfileAvatarLinkProps) {
  const initial = (name || email || "U").trim().charAt(0).toUpperCase() || "U";

  return (
    <Link
      href="/settings"
      className={className}
      aria-label="Perfil y configuración"
    >
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={name || "Perfil"}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span>{initial}</span>
      )}
    </Link>
  );
}
