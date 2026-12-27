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

// Bonfire strength: 0 = unlit/hidden, 1 = full.
const FIRE: Record<Period, number> = {
  sunrise: 1,
  morning: 0.3,
  noon: 0,
  afternoon: 0,
  evening: 0.6,
  sunset: 0.85,
  night: 1,
  midnight: 1,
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

const EMBERS: { left: string; dx: string; dl: string; ed: string }[] = [
  { left: "44%", dx: "-16px", dl: "0s", ed: "3.2s" },
  { left: "52%", dx: "12px", dl: "0.9s", ed: "2.8s" },
  { left: "48%", dx: "-6px", dl: "1.7s", ed: "3.6s" },
  { left: "56%", dx: "20px", dl: "2.3s", ed: "3s" },
  { left: "40%", dx: "-22px", dl: "0.4s", ed: "3.4s" },
  { left: "50%", dx: "4px", dl: "2.9s", ed: "2.6s" },
];

function flameStyle(duration: string, delay = "0s"): CSSProperties {
  return { ["--d" as string]: duration, animationDelay: delay };
}

export default function WinterAtmosphere() {
  const [state, setState] = useState<State | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setState(resolve());
    update();
    // Let the first frame paint at opacity 0 so the layers fade in.
    const fade = setTimeout(() => setShown(true), 60);
    const id = setInterval(update, 60_000);
    return () => {
      clearTimeout(fade);
      clearInterval(id);
    };
  }, []);

  if (!state || !state.active) return null;

  const fog = FOG[state.period];
  const fire = FIRE[state.period];

  return (
    <>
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

      <div
        className="winter-bonfire"
        aria-hidden
        style={{ opacity: shown ? fire : 0 }}
      >
        <div className="bonfire-glow" />

        {EMBERS.map((e, i) => (
          <span
            key={i}
            className="ember"
            style={
              {
                left: e.left,
                ["--dx" as string]: e.dx,
                ["--dl" as string]: e.dl,
                ["--ed" as string]: e.ed,
              } as CSSProperties
            }
          />
        ))}

        <svg viewBox="0 0 100 128" className="bonfire-art">
          <defs>
            <linearGradient id="wf-outer" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ff3b00" />
              <stop offset="0.6" stopColor="#ff7a12" />
              <stop offset="1" stopColor="#ffb02e" />
            </linearGradient>
            <linearGradient id="wf-mid" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ff9a1a" />
              <stop offset="1" stopColor="#ffd049" />
            </linearGradient>
            <linearGradient id="wf-inner" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ffd966" />
              <stop offset="1" stopColor="#fff4c2" />
            </linearGradient>
          </defs>

          {/* glowing coals under the flames */}
          <ellipse cx="50" cy="113" rx="26" ry="5" fill="#ff7a1a" opacity="0.85" />

          {/* side tongues */}
          <g className="flame" style={flameStyle("1.1s", "-0.3s")}>
            <path
              d="M26 112 C16 96 20 78 30 66 C32 78 38 82 40 90 C42 98 36 106 26 112Z"
              fill="url(#wf-outer)"
              opacity="0.9"
            />
          </g>
          <g className="flame" style={flameStyle("1.3s", "-0.7s")}>
            <path
              d="M74 112 C84 96 80 78 70 66 C68 78 62 82 60 90 C58 98 64 106 74 112Z"
              fill="url(#wf-outer)"
              opacity="0.9"
            />
          </g>

          {/* main body */}
          <g className="flame" style={flameStyle("1.5s")}>
            <path
              d="M50 6 C58 26 80 42 80 72 C80 96 68 112 50 112 C32 112 20 96 20 72 C20 54 30 46 35 32 C39 42 43 44 45 41 C45 28 47 16 50 6Z"
              fill="url(#wf-outer)"
            />
          </g>
          <g className="flame" style={flameStyle("1.2s", "-0.4s")}>
            <path
              d="M50 34 C56 50 68 58 68 78 C68 95 60 106 50 106 C40 106 32 95 32 78 C32 64 40 58 43 48 C46 54 48 54 49 51 C49 44 49 38 50 34Z"
              fill="url(#wf-mid)"
            />
          </g>
          <g className="flame" style={flameStyle("0.9s", "-0.2s")}>
            <path
              d="M50 62 C54 72 61 77 61 88 C61 98 56 105 50 105 C44 105 39 98 39 88 C39 79 44 75 46 69 C48 73 49 73 50 62Z"
              fill="url(#wf-inner)"
            />
          </g>

          {/* crossed logs */}
          <g transform="rotate(-12 50 114)">
            <rect x="8" y="108" width="84" height="13" rx="6.5" fill="#3a2212" />
            <ellipse cx="10" cy="114.5" rx="4" ry="6" fill="#6b4222" />
          </g>
          <g transform="rotate(12 50 114)">
            <rect x="8" y="108" width="84" height="13" rx="6.5" fill="#2e1b0e" />
            <ellipse cx="90" cy="114.5" rx="4" ry="6" fill="#5a3719" />
          </g>
        </svg>
      </div>
    </>
  );
}
