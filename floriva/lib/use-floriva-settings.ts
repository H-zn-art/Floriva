"use client";

import { useState, useEffect } from "react";
import { FLORIVA_WHATSAPP, normalizeWaNumber } from "./data";

interface FlorivaSettings {
  waNumber: string;
  namaToko: string;
  tagline: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

// Cache sederhana agar tidak fetch ulang di setiap komponen
let cachedSettings: FlorivaSettings | null = null;
let fetchPromise: Promise<FlorivaSettings> | null = null;

async function loadSettings(): Promise<FlorivaSettings> {
  if (cachedSettings) return cachedSettings;
  if (fetchPromise) return fetchPromise;

  fetchPromise = fetch(`${API_BASE}/pengaturan/nomor_whatsapp`)
    .then((r) => r.ok ? r.json() : null)
    .then((data) => {
      const rawNumber = data?.nilai || FLORIVA_WHATSAPP;
      const settings: FlorivaSettings = {
        waNumber: normalizeWaNumber(rawNumber),
        namaToko: "Floriva",
        tagline: "Flowers for Every Feeling",
      };
      cachedSettings = settings;
      return settings;
    })
    .catch(() => ({
      waNumber: FLORIVA_WHATSAPP,
      namaToko: "Floriva",
      tagline: "Flowers for Every Feeling",
    }));

  return fetchPromise;
}

export function useFlorivaWaNumber(): string {
  const [waNumber, setWaNumber] = useState<string>(FLORIVA_WHATSAPP);

  useEffect(() => {
    loadSettings().then((s) => setWaNumber(s.waNumber));
  }, []);

  return waNumber;
}
