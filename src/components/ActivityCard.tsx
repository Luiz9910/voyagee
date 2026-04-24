"use client";

import { useState } from "react";
import {
  Clock,
  MapPin,
  Navigation,
  Trash2,
  UtensilsCrossed,
  Camera,
  Car,
  Bed,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { getCategoryColor, getGoogleMapsDirectionsUrl } from "@/lib/utils";

const categoryIcons: Record<string, React.ReactNode> = {
  food: <UtensilsCrossed className="h-3.5 w-3.5" />,
  attraction: <Camera className="h-3.5 w-3.5" />,
  transport: <Car className="h-3.5 w-3.5" />,
  hotel: <Bed className="h-3.5 w-3.5" />,
  shopping: <ShoppingBag className="h-3.5 w-3.5" />,
  other: <MapPin className="h-3.5 w-3.5" />,
};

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

interface Props {
  activity: Activity;
  stayLat: number | null;
  stayLng: number | null;
  canEdit: boolean;
  onDelete: (id: string) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
}

function getPlaceEmbedUrl(name: string, lat: number, lng: number) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(name)}&ll=${lat},${lng}&z=17&t=k&output=embed`;
}

function getRouteEmbedUrl(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
) {
  return `https://maps.google.com/maps?saddr=${originLat},${originLng}&daddr=${destLat},${destLng}&output=embed`;
}

function getStreetViewUrl(lat: number, lng: number) {
  return `https://maps.google.com/maps?cbll=${lat},${lng}&layer=c&cbp=11,0,0,0,0&output=embed`;
}

export default function ActivityCard({ activity, stayLat, stayLng, canEdit, onDelete, onMoveUp, onMoveDown, isFirst, isLast }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [viewMode, setViewMode] = useState<"place" | "route" | "photos">("place");
  const colorClass = getCategoryColor(activity.category);

  const hasLocation = activity.lat && activity.lng;
  const hasRoute = hasLocation && stayLat && stayLng;

  function openRoute() {
    if (!activity.lat || !activity.lng) return;

    if (stayLat && stayLng) {
      window.open(
        getGoogleMapsDirectionsUrl(stayLat, stayLng, activity.lat, activity.lng),
        "_blank"
      );
    } else {
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${activity.lat},${activity.lng}`,
        "_blank"
      );
    }
  }

  function getEmbedSrc() {
    if (!activity.lat || !activity.lng) return "";

    if (viewMode === "route" && stayLat && stayLng) {
      return getRouteEmbedUrl(stayLat, stayLng, activity.lat, activity.lng);
    }

    if (viewMode === "photos") {
      return getStreetViewUrl(activity.lat, activity.lng);
    }

    return getPlaceEmbedUrl(activity.placeName, activity.lat, activity.lng);
  }

  return (
    <div className="group rounded-lg border border-zinc-200 bg-white overflow-hidden transition hover:border-emerald-200 hover:shadow-sm">
      <div className="p-3 sm:p-4">
        {/* Header */}
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
              {activity.priority}
            </span>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-zinc-900 truncate">{activity.name}</h4>
              <p className="text-xs text-zinc-500 truncate">{activity.placeName}</p>
            </div>
          </div>

          <span className={`inline-flex items-center gap-1 shrink-0 rounded-full border px-2 py-0.5 text-xs ${colorClass}`}>
            {categoryIcons[activity.category] || categoryIcons.other}
            <span className="hidden sm:inline">{activity.category}</span>
          </span>
        </div>

        {/* Info */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-zinc-500">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {activity.time}
          </span>

          {activity.address && (
            <span className="flex items-center gap-1 truncate max-w-[60vw] sm:max-w-[200px]">
              <MapPin className="h-3 w-3 shrink-0" />
              {activity.address}
            </span>
          )}
        </div>

        {activity.description && (
          <p className="mt-2 text-xs text-zinc-500">{activity.description}</p>
        )}

        {/* Action buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {hasLocation && (
            <>
              <button
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 active:bg-emerald-200"
              >
                <MapPin className="h-3.5 w-3.5" />
                {expanded ? "Esconder" : "Ver local"}
                {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>

              <button
                onClick={openRoute}
                className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 transition hover:bg-blue-100 active:bg-blue-200"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {hasRoute ? "Abrir rota" : "Abrir no Maps"}
              </button>
            </>
          )}

          {canEdit && (
            <div className="ml-auto flex items-center gap-1">
              <button
                onClick={onMoveUp}
                disabled={isFirst}
                className="flex items-center justify-center rounded-lg w-8 h-8 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 active:bg-zinc-200 disabled:opacity-30 disabled:pointer-events-none"
                title="Mover para cima"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                onClick={onMoveDown}
                disabled={isLast}
                className="flex items-center justify-center rounded-lg w-8 h-8 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 active:bg-zinc-200 disabled:opacity-30 disabled:pointer-events-none"
                title="Mover para baixo"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                onClick={() => onDelete(activity.id)}
                className="flex items-center justify-center rounded-lg w-8 h-8 text-zinc-400 transition hover:bg-red-50 hover:text-red-600 active:bg-red-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Embedded map/photos preview */}
      {expanded && hasLocation && (
        <div className="border-t border-zinc-100">
          {/* View mode tabs */}
          <div className="flex border-b border-zinc-100">
            <button
              onClick={() => setViewMode("place")}
              className={`flex-1 px-2 sm:px-3 py-2.5 text-xs font-medium transition ${
                viewMode === "place"
                  ? "bg-emerald-50 text-emerald-700 border-b-2 border-emerald-600"
                  : "text-zinc-500 hover:bg-zinc-50 active:bg-zinc-100"
              }`}
            >
              <span className="flex items-center justify-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                Local
              </span>
            </button>

            {hasRoute && (
              <button
                onClick={() => setViewMode("route")}
                className={`flex-1 px-2 sm:px-3 py-2.5 text-xs font-medium transition ${
                  viewMode === "route"
                    ? "bg-blue-50 text-blue-700 border-b-2 border-blue-600"
                    : "text-zinc-500 hover:bg-zinc-50 active:bg-zinc-100"
                }`}
              >
                <span className="flex items-center justify-center gap-1">
                  <Navigation className="h-3.5 w-3.5" />
                  Trajeto
                </span>
              </button>
            )}

            <button
              onClick={() => setViewMode("photos")}
              className={`flex-1 px-2 sm:px-3 py-2.5 text-xs font-medium transition ${
                viewMode === "photos"
                  ? "bg-purple-50 text-purple-700 border-b-2 border-purple-600"
                  : "text-zinc-500 hover:bg-zinc-50 active:bg-zinc-100"
              }`}
            >
              <span className="flex items-center justify-center gap-1">
                <Camera className="h-3.5 w-3.5" />
                Street View
              </span>
            </button>
          </div>

          {/* Iframe embed */}
          <div className="relative w-full h-[220px] sm:h-[280px] bg-zinc-100">
            <iframe
              key={viewMode}
              src={getEmbedSrc()}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}
