"use client";

import { useState } from "react";
import { Check, Copy, X } from "lucide-react";

interface Props {
  inviteCode: string;
  onClose: () => void;
}

export default function InviteModal({ inviteCode, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  const inviteUrl = `${window.location.origin}/join/${inviteCode}`;

  function copyLink() {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-0 sm:px-4">
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-xl bg-white p-5 sm:p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-900">Convidar pessoas</h2>
          <button onClick={onClose} className="flex items-center justify-center w-10 h-10 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 active:bg-zinc-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-sm text-zinc-500">
          Compartilhe o link ou o código com seus amigos para eles entrarem na viagem:
        </p>

        <div className="mb-4 flex items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-3">
          <span className="text-xs font-medium text-zinc-500 uppercase">Código:</span>
          <span className="text-lg font-bold tracking-widest text-zinc-900">{inviteCode}</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            readOnly
            value={inviteUrl}
            className="flex-1 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-700 truncate"
          />
          <button
            onClick={copyLink}
            className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 active:bg-emerald-800 shrink-0"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copiado!" : "Copiar link"}
          </button>
        </div>
      </div>
    </div>
  );
}
