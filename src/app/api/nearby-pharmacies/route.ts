import { NextRequest, NextResponse } from "next/server";
import { getFallbackPharmacies } from "@/lib/mock-data";
import { formatRelativeTime } from "@/lib/utils";
import { amplifyRest, isAmplifyConfigured } from "@/lib/amplify";
import type { PharmacyResult } from "@/lib/types";

interface StockRow {
  place_id: string;
  store_name: string;
  medicine_name: string;
  active_salt: string;
  in_stock: boolean;
  verified_by_role: "community" | "pharmacy";
  updated_at: string;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = parseFloat(searchParams.get("lat") || "26.2183");
  const lng = parseFloat(searchParams.get("lng") || "78.1828");
  const radiusKm = parseFloat(searchParams.get("radius") || "5");
  const openOnly = searchParams.get("openOnly") === "true";
  const salt = searchParams.get("salt") || "";

  let pharmacies: PharmacyResult[] = [];
  let source: "geoapify" | "fallback" = "fallback";

  const apiKey = process.env.GEOAPIFY_API_KEY;
  if (apiKey) {
    try {
      const placesUrl = new URL("https://api.geoapify.com/v2/places");
      placesUrl.searchParams.set("categories", "healthcare.pharmacy");
      placesUrl.searchParams.set(
        "filter",
        `circle:${lng},${lat},${Math.round(radiusKm * 1000)}`
      );
      placesUrl.searchParams.set("bias", `proximity:${lng},${lat}`);
      placesUrl.searchParams.set("limit", "12");
      placesUrl.searchParams.set("apiKey", apiKey);

      const res = await fetch(placesUrl.toString(), { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          features?: Array<{
            properties?: {
              place_id?: string;
              name?: string;
              address_line1?: string;
              address_line2?: string;
              formatted?: string;
              opening_hours?: string;
            };
            geometry?: { coordinates?: [number, number] };
          }>;
        };

        if (data.features && data.features.length > 0) {
          source = "geoapify";
          pharmacies = data.features.slice(0, 12).map((feature, index) => {
            const p = feature.properties || {};
            const coordinates = feature.geometry?.coordinates;
            const pLng = coordinates?.[0] ?? lng;
            const pLat = coordinates?.[1] ?? lat;
            const openingHours = p.opening_hours?.toLowerCase();
            const isOpen =
              !openingHours ||
              (!openingHours.includes("closed") &&
                !openingHours.includes("off"));
            return {
              place_id: p.place_id || `geoapify-${pLng}-${pLat}-${index}`,
              store_name: p.name || p.address_line1 || "Nearby Pharmacy",
              address:
                p.address_line2 ||
                p.formatted ||
                p.address_line1 ||
                "Nearby medical store",
              distance_km: haversineKm(lat, lng, pLat, pLng),
              is_open: isOpen,
              hours_label: p.opening_hours || (isOpen ? "Open Now" : "Closed"),
              phone: "",
              lat: pLat,
              lng: pLng,
              stock_signal: null,
            };
          });
        }
      }
    } catch (err) {
      console.warn("Geoapify lookup failed, using fallback:", err);
    }
  }

  if (pharmacies.length === 0) {
    pharmacies = getFallbackPharmacies(lat, lng);
  }

  // Merge live community stock signals from Amplify Gen 3 PostgreSQL if connected
  if (isAmplifyConfigured() && salt) {
    try {
      const encodedSalt = encodeURIComponent(`*${salt.split("(")[0].trim()}*`);
      const rows = await amplifyRest<StockRow[]>(
        `/pharmacy_stock?active_salt=ilike.${encodedSalt}&order=updated_at.desc`
      );
      if (rows && rows.length > 0) {
        const byPlace = new Map<string, StockRow>();
        for (const r of rows) {
          if (!byPlace.has(r.place_id)) byPlace.set(r.place_id, r);
        }
        pharmacies = pharmacies.map((p) => {
          const hit = byPlace.get(p.place_id);
          if (!hit) return p;
          return {
            ...p,
            stock_signal: {
              in_stock: hit.in_stock,
              verified_by_role: hit.verified_by_role,
              updated_at: hit.updated_at,
              label: `${
                hit.verified_by_role === "pharmacy"
                  ? "Pharmacy Confirmed"
                  : "Verified In Stock"
              } • ${formatRelativeTime(hit.updated_at)}`,
            },
          };
        });
      }
    } catch (err) {
      console.warn("Could not merge Amplify stock signals:", err);
    }
  }

  const filtered = pharmacies
    .filter((p) => p.distance_km <= radiusKm)
    .filter((p) => (openOnly ? p.is_open : true))
    .sort((a, b) => a.distance_km - b.distance_km);

  return NextResponse.json({
    source,
    count: filtered.length,
    pharmacies: filtered,
  });
}
