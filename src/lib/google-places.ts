export type PlacePick = {
  label: string;
  pick: () => Promise<{ address: string; name?: string }>;
};

type AutocompleteSuggestionApi = {
  fetchAutocompleteSuggestions: (request: {
    input: string;
    includedRegionCodes?: string[];
  }) => Promise<{
    suggestions: Array<{
      placePrediction?: {
        text?: { toString(): string };
        toPlace: () => {
          fetchFields: (opts: { fields: string[] }) => Promise<void>;
          formattedAddress?: string;
          displayName?: string;
        };
      };
    }>;
  }>;
};

type PlacesLibrary = {
  AutocompleteSuggestion?: AutocompleteSuggestionApi;
};

declare global {
  interface Window {
    google?: {
      maps?: {
        importLibrary: (name: "places") => Promise<PlacesLibrary>;
        places?: { AutocompleteSuggestion?: AutocompleteSuggestionApi };
      };
    };
  }
}

let loading: Promise<PlacesLibrary> | null = null;

export function getGoogleMapsKey() {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ?? "";
}

export function loadGooglePlaces(): Promise<PlacesLibrary> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Places is browser-only"));
  }
  if (window.google?.maps?.importLibrary) {
    return window.google.maps.importLibrary("places");
  }
  if (loading) return loading;

  const key = getGoogleMapsKey();
  if (!key) {
    return Promise.reject(new Error("Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"));
  }

  loading = new Promise<PlacesLibrary>((resolve, reject) => {
    const waitForMaps = () => {
      const started = Date.now();
      const tick = () => {
        if (window.google?.maps?.importLibrary) {
          window.google.maps.importLibrary("places").then(resolve, reject);
          return;
        }
        if (Date.now() - started > 8000) {
          reject(new Error("Google Maps importLibrary timed out"));
          return;
        }
        window.setTimeout(tick, 50);
      };
      tick();
    };

    const existing = document.getElementById("google-maps-js") as HTMLScriptElement | null;
    if (existing) {
      waitForMaps();
      return;
    }
    const script = document.createElement("script");
    script.id = "google-maps-js";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async`;
    script.async = true;
    script.onload = waitForMaps;
    script.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(script);
  }).catch((err) => {
    loading = null;
    throw err;
  });

  return loading;
}

export async function fetchAddressSuggestions(input: string): Promise<PlacePick[]> {
  const places = await loadGooglePlaces();
  const AutocompleteSuggestion =
    places.AutocompleteSuggestion ?? window.google?.maps?.places?.AutocompleteSuggestion;
  if (!AutocompleteSuggestion) {
    throw new Error("Places API (New) Autocomplete is not available");
  }

  const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
    input,
    includedRegionCodes: ["us"],
  });

  const mapped: PlacePick[] = [];
  for (const item of suggestions) {
    const prediction = item.placePrediction;
    const label = prediction?.text?.toString() ?? "";
    if (!prediction || !label) continue;
    mapped.push({
      label,
      pick: async () => {
        const place = prediction.toPlace();
        await place.fetchFields({ fields: ["formattedAddress", "displayName"] });
        return {
          address: place.formattedAddress ?? label,
          name: place.displayName,
        };
      },
    });
  }
  return mapped;
}
