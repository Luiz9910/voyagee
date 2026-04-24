"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  Plus,
  MapPin,
  Users,
  Calendar,
  Loader2,
  Compass,
  LogIn,
} from "lucide-react";

interface Trip {
  id: string;
  name: string;
  destination: string;
  description: string | null;
  startDate: string | null;
  createdAt: string;
  creator: { name: string };
  _count: { members: number; days: number };
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", destination: "", description: "" });
  const [showJoin, setShowJoin] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated") fetchTrips();
  }, [status]);

  async function fetchTrips() {
    const res = await fetch("/api/trips");
    if (res.ok) setTrips(await res.json());
    setLoading(false);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    const res = await fetch("/api/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const trip = await res.json();
      router.push(`/trip/${trip.id}`);
    }
    setCreating(false);
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setJoinError("");
    setJoining(true);
    const code = joinCode.trim();
    const res = await fetch(`/api/invite/${code}`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      router.push(`/trip/${data.tripId}`);
    } else {
      setJoinError("Código inválido. Verifique e tente novamente.");
    }
    setJoining(false);
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-zinc-900">Minhas Viagens</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setShowJoin(true)}
              className="flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 active:bg-zinc-100"
            >
              <LogIn className="h-4 w-4" />
              Entrar com código
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 active:bg-emerald-800"
            >
              <Plus className="h-4 w-4" />
              Nova Viagem
            </button>
          </div>
        </div>

        {trips.length === 0 && !showCreate ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Compass className="mb-4 h-12 w-12 text-zinc-300" />
            <h2 className="mb-1 text-lg font-medium text-zinc-700">Nenhuma viagem ainda</h2>
            <p className="text-sm text-zinc-500">Crie sua primeira viagem e comece a planejar!</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <button
                key={trip.id}
                onClick={() => router.push(`/trip/${trip.id}`)}
                className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 text-left transition hover:border-emerald-300 hover:shadow-md"
              >
                <h3 className="mb-1 text-base font-semibold text-zinc-900">{trip.name}</h3>
                <div className="mb-3 flex items-center gap-1 text-sm text-zinc-500">
                  <MapPin className="h-3.5 w-3.5" />
                  {trip.destination}
                </div>
                {trip.description && (
                  <p className="mb-3 text-sm text-zinc-500 line-clamp-2">{trip.description}</p>
                )}
                <div className="mt-auto flex items-center gap-4 text-xs text-zinc-400">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {trip._count.members}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {trip._count.days} dias
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {showJoin && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-0 sm:px-4">
            <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-xl bg-white p-5 sm:p-6 shadow-xl">
              <h2 className="mb-4 text-lg font-bold text-zinc-900">Entrar em uma viagem</h2>
              <p className="mb-4 text-sm text-zinc-500">
                Digite o código de convite que você recebeu:
              </p>
              <form onSubmit={handleJoin} className="space-y-4">
                {joinError && (
                  <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
                    {joinError}
                  </div>
                )}
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Cole o código aqui"
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm text-center tracking-widest"
                  required
                />
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => { setShowJoin(false); setJoinCode(""); setJoinError(""); }}
                    className="flex-1 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 active:bg-zinc-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={joining}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50"
                  >
                    {joining && <Loader2 className="h-4 w-4 animate-spin" />}
                    Entrar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-0 sm:px-4">
            <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-xl bg-white p-5 sm:p-6 shadow-xl">
              <h2 className="mb-4 text-lg font-bold text-zinc-900">Nova Viagem</h2>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-700">
                    Nome da viagem
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: Férias em Floripa"
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-700">
                    Destino
                  </label>
                  <input
                    type="text"
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    placeholder="Ex: Florianópolis, SC"
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-700">
                    Descrição (opcional)
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Sobre a viagem..."
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                    rows={3}
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="flex-1 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 active:bg-zinc-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50"
                  >
                    {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                    Criar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
