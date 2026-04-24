"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Compass, LogOut, User } from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();

  if (!session) return null;

  return (
    <nav className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-base sm:text-lg text-zinc-900">
          <Compass className="h-5 w-5 text-emerald-600" />
          voyagee
        </Link>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 text-sm text-zinc-600">
            <User className="h-4 w-4" />
            {session.user?.name}
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center justify-center rounded-lg w-10 h-10 text-sm text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-700 active:bg-zinc-200"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </nav>
  );
}
