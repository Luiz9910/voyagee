"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ActivityCard from "@/components/ActivityCard";
import AddActivityModal from "@/components/AddActivityModal";
import InviteModal from "@/components/InviteModal";
import StayModal from "@/components/StayModal";
import { formatDate } from "@/lib/utils";
import {
  Plus,
  Users,
  UserPlus,
  MapPin,
  Calendar,
  Loader2,
  ChevronLeft,
  Home,
  Trash2,
} from "lucide-react";

interface Activity {
  id: string;
  name: string;
  placeName: string;
  description: string | null;
  time: string;
  priority: number;
  address: string | null;
  lat: number | null;
  lng: number | null;
  category: string;
}

interface Day {
  id: string;
  dayNumber: number;
  date: string | null;
  title: string | null;
  activities: Activity[];
}

interface Member {
  id: string;
  role: string;
  user: { id: string; name: string; email: string };
}

interface Trip {
  id: string;
  name: string;
  destination: string;
  description: string | null;
  startDate: string | null;
  stayAddress: string | null;
  stayLat: number | null;
  stayLng: number | null;
  inviteCode: string;
  creator: { name: string; email: string };
  members: Member[];
  days: Day[];
  userRole: string;
}

export default function TripPage(props: { params: Promise<{ tripId: string }> }) {
  const { tripId } = use(props.params);
  const { status } = useSession();
  const router = useRouter();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingDay, setAddingDay] = useState(false);
  const [activityModal, setActivityModal] = useState<string | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [showStay, setShowStay] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [dayTitle, setDayTitle] = useState("");
  const [dayDate, setDayDate] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated") fetchTrip();
  }, [status]);

  async function fetchTrip() {
    const res = await fetch(`/api/trips/${tripId}`);
    if (res.ok) {
      setTrip(await res.json());
    } else {
      router.push("/dashboard");
    }
    setLoading(false);
  }

  async function addDay() {
    setAddingDay(true);
    await fetch(`/api/trips/${tripId}/days`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: dayTitle || undefined,
        date: dayDate || undefined,
      }),
    });
    setDayTitle("");
    setDayDate("");
    setAddingDay(false);
    fetchTrip();
  }

  async function deleteDay(dayId: string) {
    await fetch(`/api/trips/${tripId}/days/${dayId}`, { method: "DELETE" });
    fetchTrip();
  }

  async function deleteActivity(dayId: string, activityId: string) {
    await fetch(`/api/trips/${tripId}/days/${dayId}/activities/${activityId}`, {
      method: "DELETE",
    });
    fetchTrip();
  }

  async function moveActivity(dayId: string, activities: Activity[], fromIndex: number, toIndex: number) {
    if (toIndex < 0 || toIndex >= activities.length) return;

    const reordered = [...activities];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);

    const updates = reordered.map((a, i) => ({ id: a.id, priority: i + 1 }));

    // Optimistic update
    setTrip((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        days: prev.days.map((d) =>
          d.id === dayId
            ? { ...d, activities: reordered.map((a, i) => ({ ...a, priority: i + 1 })) }
            : d
        ),
      };
    });

    await fetch(`/api/trips/${tripId}/days/${dayId}/reorder`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
  }

  const canEdit = trip?.userRole === "owner" || trip?.userRole === "editor";

  if (status === "loading" || loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!trip) return null;

  return (
    <div className="flex flex-col flex-1">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.push("/dashboard")}
            className="mb-3 flex items-center gap-1 text-sm text-zinc-500 transition hover:text-zinc-700"
          >
            <ChevronLeft className="h-4 w-4" />
            Voltar
          </button>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">{trip.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-zinc-500">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {trip.destination}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {trip.members.length} pessoa{trip.members.length !== 1 && "s"}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {trip.days.length} dia{trip.days.length !== 1 && "s"}
                </span>
              </div>
              {trip.description && (
                <p className="mt-2 text-sm text-zinc-500">{trip.description}</p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowStay(true)}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 active:bg-zinc-100"
              >
                <Home className="h-4 w-4" />
                {trip.stayAddress ? "Hospedagem" : "Definir hospedagem"}
              </button>
              <button
                onClick={() => setShowMembers(!showMembers)}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 active:bg-zinc-100"
              >
                <Users className="h-4 w-4" />
                Membros
              </button>
              <button
                onClick={() => setShowInvite(true)}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 active:bg-emerald-800"
              >
                <UserPlus className="h-4 w-4" />
                Convidar
              </button>
            </div>
          </div>

          {/* Stay info */}
          {trip.stayAddress && (
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              <Home className="h-4 w-4 shrink-0" />
              <span>Hospedagem: {trip.stayAddress}</span>
            </div>
          )}

          {/* Members panel */}
          {showMembers && (
            <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-4">
              <h3 className="mb-3 text-sm font-semibold text-zinc-900">Membros da viagem</h3>
              <div className="space-y-2">
                {trip.members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-600">
                        {m.user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-900">{m.user.name}</p>
                        <p className="text-xs text-zinc-500">{m.user.email}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600">
                      {m.role === "owner" ? "Dono" : m.role === "editor" ? "Editor" : "Visualizador"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Days */}
        <div className="space-y-6">
          {trip.days.map((day) => (
            <div key={day.id} className="rounded-xl border border-zinc-200 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-sm font-bold text-emerald-700">
                    {day.dayNumber}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900">
                      Dia {day.dayNumber}
                      {day.title && ` - ${day.title}`}
                    </h3>
                    {day.date && (
                      <p className="text-xs text-zinc-500">{formatDate(day.date)}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {canEdit && (
                    <>
                      <button
                        onClick={() => setActivityModal(day.id)}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 active:bg-emerald-200"
                      >
                        <Plus className="h-4 w-4" />
                        <span className="hidden sm:inline">Atividade</span>
                        <span className="sm:hidden">Add</span>
                      </button>
                      <button
                        onClick={() => deleteDay(day.id)}
                        className="flex items-center justify-center rounded-lg w-9 h-9 text-zinc-400 transition hover:bg-red-50 hover:text-red-600 active:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="p-4">
                {day.activities.length === 0 ? (
                  <p className="text-center text-sm text-zinc-400 py-4">
                    Nenhuma atividade ainda
                  </p>
                ) : (
                  <div className="space-y-3">
                    {day.activities.map((activity, index) => (
                      <ActivityCard
                        key={activity.id}
                        activity={activity}
                        stayLat={trip.stayLat}
                        stayLng={trip.stayLng}
                        canEdit={!!canEdit}
                        onDelete={(id) => deleteActivity(day.id, id)}
                        onMoveUp={() => moveActivity(day.id, day.activities, index, index - 1)}
                        onMoveDown={() => moveActivity(day.id, day.activities, index, index + 1)}
                        isFirst={index === 0}
                        isLast={index === day.activities.length - 1}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Add day */}
          {canEdit && (
            <div className="rounded-xl border-2 border-dashed border-zinc-300 bg-white p-4">
              <h3 className="mb-3 text-sm font-semibold text-zinc-700">Adicionar dia</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={dayTitle}
                  onChange={(e) => setDayTitle(e.target.value)}
                  placeholder="Título (opcional)"
                  className="flex-1 rounded-lg border border-zinc-300 px-3 py-2.5 text-sm"
                />
                <input
                  type="date"
                  value={dayDate}
                  onChange={(e) => setDayDate(e.target.value)}
                  className="w-full sm:w-auto rounded-lg border border-zinc-300 px-3 py-2.5 text-sm"
                />
                <button
                  onClick={addDay}
                  disabled={addingDay}
                  className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50"
                >
                  {addingDay ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  Adicionar Dia
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {activityModal && (
        <AddActivityModal
          tripId={tripId}
          dayId={activityModal}
          onClose={() => setActivityModal(null)}
          onCreated={fetchTrip}
        />
      )}

      {showInvite && (
        <InviteModal
          inviteCode={trip.inviteCode}
          onClose={() => setShowInvite(false)}
        />
      )}

      {showStay && (
        <StayModal
          tripId={tripId}
          currentAddress={trip.stayAddress}
          currentLat={trip.stayLat}
          currentLng={trip.stayLng}
          onClose={() => setShowStay(false)}
          onSaved={fetchTrip}
        />
      )}
    </div>
  );
}
