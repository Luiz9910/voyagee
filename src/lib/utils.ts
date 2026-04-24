export function getGoogleMapsDirectionsUrl(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
) {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`;
}

export function getGoogleMapsSearchUrl(lat: number, lng: number, name: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&query_place_id=&center=${lat},${lng}`;
}

export function getCategoryIcon(category: string) {
  const icons: Record<string, string> = {
    food: "UtensilsCrossed",
    attraction: "Camera",
    transport: "Car",
    hotel: "Bed",
    shopping: "ShoppingBag",
    other: "MapPin",
  };
  return icons[category] || icons.other;
}

export function getCategoryColor(category: string) {
  const colors: Record<string, string> = {
    food: "bg-orange-100 text-orange-700 border-orange-200",
    attraction: "bg-purple-100 text-purple-700 border-purple-200",
    transport: "bg-blue-100 text-blue-700 border-blue-200",
    hotel: "bg-green-100 text-green-700 border-green-200",
    shopping: "bg-pink-100 text-pink-700 border-pink-200",
    other: "bg-gray-100 text-gray-700 border-gray-200",
  };
  return colors[category] || colors.other;
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}
