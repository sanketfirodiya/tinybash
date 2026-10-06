type PlacesLibrary = {
  AutocompleteSuggestion: {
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
};

declare global {
  interface Window {
    google?: {
      maps?: {
        importLibrary: (name: "places") => Promise<PlacesLibrary>;
      };
    };
  }
}

let loading: Promise<PlacesLibrary> | null = null;

export function getGoogleMapsKey() {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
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

  loading = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = "google-maps-js";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&libraries=places&loading=async`;
    script.async = true;
    script.onload = () => {
      if (!window.google?.maps?.importLibrary) {
        reject(new Error("Google Maps loaded without importLibrary"));
        return;
      }
      window.google.maps.importLibrary("places").then(resolve, reject);
    };
    script.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(script);
  });

  return loading;
}
