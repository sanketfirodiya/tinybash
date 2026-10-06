"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  fetchAddressSuggestions,
  getGoogleMapsKey,
  type PlacePick,
} from "@/lib/google-places";

export function AddressAutocomplete({ defaultValue }: { defaultValue?: string }) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [suggestions, setSuggestions] = useState<PlacePick[]>([]);
  const [dirty, setDirty] = useState(false);
  const skipSearch = useRef(false);
  const requestId = useRef(0);
  const enabled = Boolean(getGoogleMapsKey());

  useEffect(() => {
    if (skipSearch.current) {
      skipSearch.current = false;
      return;
    }
    if (!enabled || !dirty) return;
    if (query.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const id = ++requestId.current;
    const handle = window.setTimeout(async () => {
      try {
        const next = await fetchAddressSuggestions(query);
        if (id !== requestId.current) return;
        setSuggestions(next);
        setOpen(next.length > 0);
        setActive(0);
      } catch (err) {
        if (id !== requestId.current) return;
        console.error(err);
        setSuggestions([]);
      }
    }, 200);

    return () => window.clearTimeout(handle);
  }, [dirty, enabled, query]);

  async function choose(index: number) {
    const item = suggestions[index];
    if (!item) return;
    const picked = await item.pick();
    skipSearch.current = true;
    setQuery(picked.address);
    setOpen(false);
    setSuggestions([]);
    fillVenueNameIfEmpty(inputRef.current, picked.name);
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        id="venue_address"
        name="venue_address"
        value={query}
        onChange={(e) => {
          setDirty(true);
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          if (suggestions.length > 0) setOpen(true);
        }}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 120);
        }}
        onKeyDown={(e) => {
          if (!open || suggestions.length === 0) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => (i + 1) % suggestions.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => (i - 1 + suggestions.length) % suggestions.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            void choose(active);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        className="story-input"
        placeholder="Start typing an address"
        autoComplete="street-address"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open && suggestions.length > 0}
        aria-controls={listId}
      />
      {open && suggestions.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-xl border-2 border-stroke bg-white shadow-[0_10px_0_rgba(44,36,28,0.06)]"
        >
          {suggestions.map((item, index) => (
            <li key={`${item.label}-${index}`} role="option" aria-selected={index === active}>
              <button
                type="button"
                className={`w-full px-3 py-2 text-left text-sm ${
                  index === active ? "bg-sage/20 font-bold" : "hover:bg-cream"
                }`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => void choose(index)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function fillVenueNameIfEmpty(addressInput: HTMLInputElement | null, name?: string) {
  if (!addressInput || !name) return;
  const venue = addressInput.form?.elements.namedItem("venue_name");
  if (venue instanceof HTMLInputElement && !venue.value.trim()) {
    venue.value = name;
  }
}
