"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";

interface Props {
  tripId: string;
  currentAddress: string | null;
  currentLat: number | null;
  currentLng: number | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function StayModal({ tripId, currentAddress, currentLat, currentLng, onClose, onSaved }: Props) {
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState(currentAddress || "");
  const [lat, setLat] = useState(currentLat?.toString() || "");
  const [lng, setLng] = useState(currentLng?.toString() || "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    await fetch(`/api/trips/${tripId}/stay`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stayAddress: address,
        stayLat: lat ? parseFloat(lat) : null,
        stayLng: lng ? parseFloat(lng) : null,
      }),
    });

    setLoading(false);
    onSaved();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-0 sm:px-4">
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-xl bg-white p-5 sm:p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-900">Local de hospedagem</h2>
          <button onClick={onClose} className="flex items-center justify-center w-10 h-10 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 active:bg-zinc-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-sm text-zinc-500">
          Defina onde vocês vão ficar. As rotas serão calculadas a partir deste local.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700">Endereço</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Ex: Hotel Ibis, R. Central, 500"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700">Latitude</label>
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="-27.5954"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700">Longitude</label>
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="-48.5480"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 active:bg-zinc-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
