"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Compass, Loader2 } from "lucide-react";

export default function JoinPage(props: { params: Promise<{ code: string }> }) {
  const { code } = use(props.params);
  const { status } = useSession();
  const router = useRouter();
  const [message, setMessage] = useState("Entrando na viagem...");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/login?callbackUrl=/join/${code}`);
      return;
    }
    if (status === "authenticated") joinTrip();
  }, [status]);

  async function joinTrip() {
    const res = await fetch(`/api/invite/${code}`, { method: "POST" });

    if (res.ok) {
      const data = await res.json();
      if (data.alreadyMember) {
        setMessage("Você já está nessa viagem! Redirecionando...");
      } else {
        setMessage("Entrou na viagem! Redirecionando...");
      }
      setTimeout(() => router.push(`/trip/${data.tripId}`), 1500);
    } else {
      setMessage("Convite inválido ou expirado");
      setError(true);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4">
      <div className="text-center">
        <Compass className="mx-auto mb-4 h-10 w-10 text-emerald-600" />
        {!error && <Loader2 className="mx-auto mb-4 h-6 w-6 animate-spin text-emerald-600" />}
        <p className={`text-sm ${error ? "text-red-600" : "text-zinc-600"}`}>{message}</p>
        {error && (
          <button
            onClick={() => router.push("/dashboard")}
            className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            Ir para o dashboard
          </button>
        )}
      </div>
    </div>
  );
}
