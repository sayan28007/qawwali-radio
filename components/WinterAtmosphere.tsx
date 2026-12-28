"use client";

import { useEffect, useState, type CSSProperties } from "react";
import "./winter.css";

type Period =
  | "sunrise"
  | "morning"
  | "noon"
  | "afternoon"
  | "evening"
  | "sunset"
  | "night"
  | "midnight";

// Same hour boundaries as TimeOfDayBackground, so the weather matches the scene.
function periodForHour(hour: number): Period {
  if (hour >= 5 && hour < 7) return "sunrise";
  if (hour >= 7 && hour < 11) return "morning";
  if (hour >= 11 && hour < 14) return "noon";
  if (hour >= 14 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 19) return "evening";
  if (hour >= 19 && hour < 20) return "sunset";
  if (hour >= 20 && hour < 24) return "night";
  return "midnight"; // 0–5
}

// ---- Tuning knobs -------------------------------------------------------
// opacity: 0 = no fog, 1 = full strength.  rgb: fog tint.
const FOG: Record<Period, { opacity: number; rgb: string }> = {
  sunrise: { opacity: 0.8, rgb: "238,214,208" }, // early-morning mist, pinkish
  morning: { opacity: 0.4, rgb: "226,232,238" }, // burning off
  noon: { opacity: 0.12, rgb: "235,238,242" },
  afternoon: { opacity: 0.18, rgb: "235,236,238" },
  evening: { opacity: 0.3, rgb: "210,190,186" },
  sunset: { opacity: 0.28, rgb: "224,176,160" },
  night: { opacity: 0.6, rgb: "140,160,198" },
  midnight: { opacity: 0.8, rgb: "120,140,185" },
};

// Months (0 = Jan) that count as winter: Nov, Dec, Jan, Feb.
const WINTER_MONTHS = [10, 11, 0, 1];
// -------------------------------------------------------------------------

const PERIODS: Period[] = [
  "sunrise",
  "morning",
  "noon",
  "afternoon",
  "evening",
  "sunset",
  "night",
  "midnight",
];

function isPeriod(v: string | null): v is Period {
  return v !== null && (PERIODS as string[]).includes(v);
}

type State = { active: boolean; period: Period };

function resolve(): State {
  const now = new Date();
  // Preview helper: add ?winter=midnight (or any period) to the URL to force
  // the effect on, even outside winter or at the wrong hour.
  const forced = new URLSearchParams(window.location.search).get("winter");
  if (isPeriod(forced)) return { active: true, period: forced };
  return {
    active: WINTER_MONTHS.includes(now.getMonth()),
    period: periodForHour(now.getHours()),
  };
}

export default function WinterAtmosphere() {
  const [state, setState] = useState<State | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setState(resolve());
    update();
    // Let the first frame paint at opacity 0 so the fog fades in.
    const fade = setTimeout(() => setShown(true), 60);
    const id = setInterval(update, 60_000);
    return () => {
      clearTimeout(fade);
      clearInterval(id);
    };
  }, []);

  if (!state || !state.active) return null;

  const fog = FOG[state.period];

  return (
    <div
      className="winter-fog"
      aria-hidden
      style={
        {
          ["--fog-rgb" as string]: fog.rgb,
          opacity: shown ? fog.opacity : 0,
        } as CSSProperties
      }
    >
      <div className="fog-veil" />
      <div className="fog-band fog-mid" />
      <div className="fog-band fog-ground" />
    </div>
  );
}
