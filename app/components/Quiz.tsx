"use client";

import { useState, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// Types & Constants
// ─────────────────────────────────────────────────────────────────────────────

type Screen =
  | "splash"
  | "age"
  | "goal"
  | "challenge"
  | "body"
  | "occasions"
  | "skin-tone"
  | "eye-color"
  | "hair-color"
  | "style"
  | "capsule-swipe"
  | "social-proof"
  | "fit"
  | "shopping"
  | "brands"
  | "budget"
  | "loading"
  | "paywall";

type BrandTier = "accessible" | "midrange" | "premium" | "designer";

interface Answers {
  age: string;
  goal: string;
  challenge: string;
  body: string;
  occasions: string[];
  skinTone: string;
  eyeColor: string;
  hairColor: string;
  style: string;
  capsuleLikes: string[];
  fit: string;
  shopping: string;
  brands: string[];
  budget: string;
}

const FLOW: Screen[] = [
  "splash",
  "age",
  "goal",
  "challenge",
  "body",
  "occasions",
  "skin-tone",
  "eye-color",
  "hair-color",
  "style",
  "capsule-swipe",
  "social-proof",
  "fit",
  "shopping",
  "brands",
  "budget",
  "loading",
  "paywall",
];

const QUIZ_ORDER: Screen[] = [
  "age",
  "goal",
  "challenge",
  "body",
  "occasions",
  "skin-tone",
  "eye-color",
  "hair-color",
  "style",
  "capsule-swipe",
  "fit",
  "shopping",
  "brands",
  "budget",
];

const TOTAL_STEPS = QUIZ_ORDER.length;

function getStep(screen: Screen): number | null {
  const idx = QUIZ_ORDER.indexOf(screen);
  return idx >= 0 ? idx + 1 : null;
}

const EMPTY_ANSWERS: Answers = {
  age: "",
  goal: "",
  challenge: "",
  body: "",
  occasions: [],
  skinTone: "",
  eyeColor: "",
  hairColor: "",
  style: "",
  capsuleLikes: [],
  fit: "",
  shopping: "",
  brands: [],
  budget: "",
};

// ─────────────────────────────────────────────────────────────────────────────
// Icon Components
// ─────────────────────────────────────────────────────────────────────────────

function CheckMark({ className = "w-3 h-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path
        fillRule="evenodd"
        d="M20.707 5.293a1 1 0 010 1.414l-11 11a1 1 0 01-1.414 0l-5-5a1 1 0 111.414-1.414L9 15.586 19.293 5.293a1 1 0 011.414 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      className="w-5 h-5"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function StarIcon({ filled = true }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.5}
      className="w-4 h-4 text-amber-400"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
      />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared UI Components
// ─────────────────────────────────────────────────────────────────────────────

function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`flex-1 h-1 rounded-full transition-all duration-500 ${
            i < step ? "bg-rose-500" : "bg-gray-200"
          }`}
        />
      ))}
    </div>
  );
}

function QuizHeader({ step, onBack }: { step: number; onBack: () => void }) {
  const milestoneHints: Record<number, string> = {
    1: "Let's personalize your plan",
    4: "Great — building your body profile",
    7: "Halfway there — adding your color palette",
    10: "Almost done — finalizing your style",
    13: "Last few questions — nearly ready!",
  };
  const closestHint = Object.keys(milestoneHints)
    .map(Number)
    .filter((k) => k <= step)
    .slice(-1)[0];
  const hint = milestoneHints[closestHint] ?? "Building your personal plan";

  return (
    <div className="bg-white sticky top-0 z-10 border-b border-gray-50">
      <div className="flex items-center gap-3 px-4 pt-4 pb-2">
        <button
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500 flex-shrink-0"
          aria-label="Go back"
        >
          <ChevronLeft />
        </button>
        <div className="flex-1">
          <ProgressBar step={step} total={TOTAL_STEPS} />
        </div>
        <span className="text-xs text-gray-400 w-10 text-right flex-shrink-0">
          {step}/{TOTAL_STEPS}
        </span>
      </div>
      <p className="text-center text-[10px] text-rose-400 font-semibold tracking-wide pb-2 px-4">
        ✦ {hint}
      </p>
    </div>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled = false,
  variant = "rose",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "rose" | "white";
}) {
  const base =
    "w-full py-4 rounded-2xl font-semibold text-base transition-all duration-200 active:scale-[0.98]";
  const styles = {
    rose: disabled
      ? `${base} bg-gray-100 text-gray-400 cursor-not-allowed`
      : `${base} bg-rose-500 text-white hover:bg-rose-600 shadow-lg shadow-rose-100`,
    white: `${base} bg-white text-rose-600 font-bold shadow-xl`,
  };

  return (
    <button onClick={onClick} disabled={disabled} className={styles[variant]}>
      {children}
    </button>
  );
}

interface OptionItem {
  id: string;
  label: string;
  sublabel?: string;
  emoji?: string;
  color?: string;
}

function OptionCard({
  item,
  selected,
  onClick,
  multiSelect = false,
}: {
  item: OptionItem;
  selected: boolean;
  onClick: () => void;
  multiSelect?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-150 ${
        selected
          ? "border-rose-500 bg-rose-50 shadow-sm"
          : "border-gray-100 bg-white hover:border-rose-200 hover:bg-rose-50/30"
      }`}
    >
      {item.color ? (
        <div
          className="w-10 h-10 rounded-xl flex-shrink-0 shadow-sm"
          style={{ background: item.color }}
        />
      ) : item.emoji ? (
        <span className="text-xl w-8 text-center flex-shrink-0">{item.emoji}</span>
      ) : null}

      <div className="flex-1 min-w-0">
        <p
          className={`font-medium text-sm leading-tight ${
            selected ? "text-rose-800" : "text-gray-800"
          }`}
        >
          {item.label}
        </p>
        {item.sublabel && (
          <p className="text-xs text-gray-400 mt-0.5 leading-snug">{item.sublabel}</p>
        )}
      </div>

      <div
        className={`flex-shrink-0 w-5 h-5 flex items-center justify-center transition-all ${
          multiSelect ? "rounded-md" : "rounded-full"
        } border-2 ${selected ? "border-rose-500 bg-rose-500" : "border-gray-300"}`}
      >
        {selected && <CheckMark className="w-3 h-3 text-white" />}
      </div>
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Question Data
// ─────────────────────────────────────────────────────────────────────────────

const AGE_OPTIONS: OptionItem[] = [
  { id: "18-24", label: "18–24", emoji: "✦" },
  { id: "25-29", label: "25–29", emoji: "✦" },
  { id: "30-34", label: "30–34", emoji: "✦" },
  { id: "35-39", label: "35–39", emoji: "✦" },
  { id: "40-44", label: "40–44", emoji: "✦" },
  { id: "45-49", label: "45–49", emoji: "✦" },
  { id: "50-54", label: "50–54", emoji: "✦" },
  { id: "55-59", label: "55–59", emoji: "✦" },
  { id: "60+", label: "60 and above", emoji: "✦" },
];

const GOAL_OPTIONS: OptionItem[] = [
  {
    id: "polished",
    label: "Look polished and put-together every day",
    sublabel: "Feel confident without trying too hard",
    emoji: "✨",
  },
  {
    id: "rediscover",
    label: "Rediscover my personal style",
    sublabel: "Break free from my style rut",
    emoji: "🔍",
  },
  {
    id: "body",
    label: "Dress my best for my body right now",
    sublabel: "Find what truly flatters me today",
    emoji: "💪",
  },
  {
    id: "simplify",
    label: "Build a smarter, simpler wardrobe",
    sublabel: "Own less, love everything I own",
    emoji: "🧹",
  },
];

const CHALLENGE_OPTIONS: OptionItem[] = [
  {
    id: "full-closet",
    label: "Nothing to wear despite a full closet",
    sublabel: "I own a lot but wear maybe 20% of it",
    emoji: "🚪",
  },
  {
    id: "outdated",
    label: "My style feels stuck in another decade",
    sublabel: "I'm ready for an honest, modern refresh",
    emoji: "📅",
  },
  {
    id: "flattering",
    label: "I don't know what actually flatters my body",
    sublabel: "Cut, fit, and silhouette confuse me",
    emoji: "🪞",
  },
  {
    id: "shopping",
    label: "Shopping takes forever and rarely feels right",
    sublabel: "I over-research and still feel unsure",
    emoji: "🛒",
  },
  {
    id: "comfort-vs-style",
    label: "I dress for comfort but want more style",
    sublabel: "I want both — why is that so hard?",
    emoji: "🤔",
  },
];

interface ColorSwatchOption {
  id: string;
  label: string;
  sublabel?: string;
  color: string;
}

const SKIN_TONE_OPTIONS: ColorSwatchOption[] = [
  {
    id: "fair-cool",
    label: "Very Fair / Porcelain",
    sublabel: "Pink or rosy undertones",
    color: "#f5ddd6",
  },
  {
    id: "fair-warm",
    label: "Fair / Light",
    sublabel: "Peachy or golden undertones",
    color: "#f5c9a0",
  },
  {
    id: "light-neutral",
    label: "Light / Medium",
    sublabel: "Neutral, balanced undertones",
    color: "#e8b48a",
  },
  {
    id: "medium-warm",
    label: "Medium / Olive",
    sublabel: "Warm golden or olive undertones",
    color: "#c8956c",
  },
  {
    id: "deep-warm",
    label: "Tan / Deep",
    sublabel: "Rich warm undertones",
    color: "#a07050",
  },
  {
    id: "deep-cool",
    label: "Deep / Rich",
    sublabel: "Cool or neutral deep undertones",
    color: "#6b3a28",
  },
];

const EYE_COLOR_OPTIONS: ColorSwatchOption[] = [
  { id: "blue", label: "Blue or Blue-Grey", color: "#5b8db8" },
  { id: "green", label: "Green or Teal", color: "#4a9e6a" },
  { id: "hazel", label: "Hazel or Brown-Green", color: "#8b7355" },
  { id: "honey", label: "Light Brown or Honey", color: "#b8885a" },
  { id: "dark-brown", label: "Dark Brown", color: "#6b3a20" },
  { id: "very-dark", label: "Very Dark Brown or Black", color: "#2a1408" },
];

const HAIR_COLOR_OPTIONS: ColorSwatchOption[] = [
  { id: "platinum", label: "Platinum or White Blonde", color: "#e8e0c0" },
  { id: "golden-blonde", label: "Golden or Honey Blonde", color: "#d4a84b" },
  { id: "dark-blonde", label: "Dark Blonde or Dirty Blonde", color: "#a08040" },
  { id: "auburn", label: "Auburn, Red or Copper", color: "#8b3a20" },
  { id: "light-brown", label: "Light Brown or Chestnut", color: "#8b5e3c" },
  { id: "dark-brown", label: "Dark Brown or Espresso", color: "#4a2c18" },
  { id: "black", label: "Black or Blue-Black", color: "#1a0c04" },
  { id: "grey-silver", label: "Grey or Silver", color: "#a8a8b0" },
  { id: "white-natural", label: "White or Natural White", color: "#d0d0d4" },
];

const OCCASION_OPTIONS: OptionItem[] = [
  {
    id: "everyday",
    label: "Everyday & Errands",
    sublabel: "Casual day-to-day looks",
    emoji: "☀️",
  },
  {
    id: "office",
    label: "Office & Professional",
    sublabel: "Work-appropriate outfits",
    emoji: "💼",
  },
  {
    id: "social",
    label: "Dinners & Social Events",
    sublabel: "Going out and entertaining",
    emoji: "🥂",
  },
  {
    id: "travel",
    label: "Travel & Vacation",
    sublabel: "Pack-smart, look effortless",
    emoji: "✈️",
  },
  {
    id: "athleisure",
    label: "Fitness & Athleisure",
    sublabel: "Active and casual day looks",
    emoji: "🏃‍♀️",
  },
  {
    id: "special",
    label: "Special Occasions",
    sublabel: "Weddings, galas, celebrations",
    emoji: "🎉",
  },
];

const STYLE_OPTIONS: OptionItem[] = [
  {
    id: "classic",
    label: "Classic Elegance",
    sublabel: "Timeless, refined, effortlessly polished",
    emoji: "🎩",
  },
  {
    id: "minimalist",
    label: "Modern Minimalist",
    sublabel: "Clean lines, intentional simplicity",
    emoji: "◻️",
  },
  {
    id: "casual-chic",
    label: "Casual Chic",
    sublabel: "Effortlessly put-together, never overdone",
    emoji: "👟",
  },
  {
    id: "boho",
    label: "Boho & Relaxed",
    sublabel: "Free-spirited, textured, and laid-back",
    emoji: "🌿",
  },
  {
    id: "sophisticated",
    label: "Smart & Sophisticated",
    sublabel: "Polished, confident, boardroom-ready",
    emoji: "👔",
  },
];

const FIT_OPTIONS: OptionItem[] = [
  {
    id: "minimize-mid",
    label: "Minimize my midsection",
    sublabel: "Draw attention away from the belly area",
    emoji: "🎯",
  },
  {
    id: "elongate",
    label: "Look taller and leaner",
    sublabel: "Vertical lines and longer silhouettes",
    emoji: "📐",
  },
  {
    id: "define-waist",
    label: "Show off my waist",
    sublabel: "Cuts that highlight natural curves",
    emoji: "✂️",
  },
  {
    id: "balance",
    label: "Balance my proportions",
    sublabel: "Create a harmonious top-to-bottom look",
    emoji: "⚖️",
  },
  {
    id: "comfort",
    label: "Comfortable yet structured",
    sublabel: "Ease first — but never looking shapeless",
    emoji: "🛋️",
  },
];

const SHOPPING_OPTIONS: OptionItem[] = [
  {
    id: "in-store",
    label: "In-store — I like to touch and try on",
    sublabel: "Physical shopping is my preference",
    emoji: "🏪",
  },
  {
    id: "online-browse",
    label: "Online, but I browse for hours",
    sublabel: "Too many choices, rarely decisive",
    emoji: "💻",
  },
  {
    id: "impulse",
    label: "I buy on impulse and often regret it",
    sublabel: "Sales and trends lead me astray",
    emoji: "😬",
  },
  {
    id: "rarely",
    label: "I barely shop — I never know what to get",
    sublabel: "Choice paralysis keeps me from buying",
    emoji: "🤷‍♀️",
  },
];

const BUDGET_OPTIONS: OptionItem[] = [
  { id: "under-200", label: "Under $200 per season", emoji: "💵" },
  { id: "200-500", label: "$200 – $500 per season", emoji: "💵" },
  { id: "500-1000", label: "$500 – $1,000 per season", emoji: "💳" },
  { id: "1000-2000", label: "$1,000 – $2,000 per season", emoji: "💳" },
  { id: "2000-plus", label: "$2,000+ per season", emoji: "💎" },
];

interface CapsuleExample {
  id: string;
  name: string;
  emoji: string;
  description: string;
  colors: string[];
  pieces: string[];
  outfitCount: number;
  vibe: string;
}

const CAPSULE_EXAMPLES: CapsuleExample[] = [
  {
    id: "weekend-casual",
    name: "Weekend Casual",
    emoji: "☀️",
    description: "Effortless everyday looks",
    colors: ["#c8b48a", "#8a9e7a", "#f5f0e8", "#7a8a6a"],
    pieces: ["Wide-leg trousers", "Classic white tee", "Denim jacket", "Leather sneakers"],
    outfitCount: 24,
    vibe: "Relaxed & Comfortable",
  },
  {
    id: "office-polish",
    name: "Office Polish",
    emoji: "💼",
    description: "Confident, put-together workday outfits",
    colors: ["#2c3e50", "#8a9ea8", "#e8eaec", "#c04838"],
    pieces: ["Tailored blazer", "Straight-leg trousers", "Silk blouse", "Pointed-toe heels"],
    outfitCount: 28,
    vibe: "Smart & Professional",
  },
  {
    id: "evening-chic",
    name: "Evening Chic",
    emoji: "🥂",
    description: "Elegant looks for dinners and events",
    colors: ["#1a1a2e", "#c8a870", "#f5e8d8", "#8a2040"],
    pieces: ["Wrap dress", "Wide-leg evening trousers", "Silk cami", "Block heel sandals"],
    outfitCount: 18,
    vibe: "Sophisticated & Glamorous",
  },
  {
    id: "travel-smart",
    name: "Travel Smart",
    emoji: "✈️",
    description: "Pack light, arrive looking polished",
    colors: ["#3a4a5a", "#c8b898", "#f0ece0", "#6a8070"],
    pieces: ["Wrinkle-free trousers", "Versatile layering tops", "Comfortable dress", "Ballet flats"],
    outfitCount: 32,
    vibe: "Practical & Polished",
  },
  {
    id: "boho-earthy",
    name: "Boho & Earthy",
    emoji: "🌿",
    description: "Free-spirited, natural aesthetic",
    colors: ["#8a6a40", "#c8a868", "#f5e8c8", "#6a8a58"],
    pieces: ["Flowy midi skirt", "Embroidered blouse", "Linen wide-legs", "Strappy sandals"],
    outfitCount: 20,
    vibe: "Relaxed & Artistic",
  },
  {
    id: "classic-minimal",
    name: "Classic Minimal",
    emoji: "◻️",
    description: "Timeless, clean-line wardrobe",
    colors: ["#1a1a1a", "#e8e0d0", "#c8c0b8", "#a08870"],
    pieces: ["Slim tailored trousers", "Cashmere crewneck", "Trench coat", "Classic loafers"],
    outfitCount: 26,
    vibe: "Refined & Timeless",
  },
];

interface BrandOption {
  id: string;
  label: string;
  tier: BrandTier;
  range: string;
}

const BRAND_OPTIONS: BrandOption[] = [
  { id: "zara", label: "Zara", tier: "accessible", range: "$20–$120" },
  { id: "mango", label: "Mango", tier: "accessible", range: "$25–$150" },
  { id: "hm", label: "H&M", tier: "accessible", range: "$10–$80" },
  { id: "uniqlo", label: "Uniqlo", tier: "accessible", range: "$15–$100" },
  { id: "asos", label: "ASOS", tier: "accessible", range: "$20–$100" },
  { id: "cos", label: "COS", tier: "midrange", range: "$60–$300" },
  { id: "andotherstories", label: "& Other Stories", tier: "midrange", range: "$50–$250" },
  { id: "reiss", label: "Reiss", tier: "midrange", range: "$80–$400" },
  { id: "massimo", label: "Massimo Dutti", tier: "midrange", range: "$70–$350" },
  { id: "jcrew", label: "J.Crew", tier: "midrange", range: "$50–$300" },
  { id: "reformation", label: "Reformation", tier: "premium", range: "$100–$500" },
  { id: "lkbennett", label: "LK Bennett", tier: "premium", range: "$150–$600" },
  { id: "anthropologie", label: "Anthropologie", tier: "premium", range: "$80–$500" },
  { id: "toryburch", label: "Tory Burch", tier: "premium", range: "$100–$600" },
  { id: "hobbs", label: "Hobbs", tier: "premium", range: "$120–$600" },
  { id: "maxmara", label: "Max Mara", tier: "designer", range: "$400–$2,000+" },
  { id: "ralphlauren", label: "Ralph Lauren", tier: "designer", range: "$200–$1,500" },
  { id: "theory", label: "Theory", tier: "designer", range: "$200–$800" },
  { id: "vince", label: "Vince", tier: "designer", range: "$150–$700" },
  { id: "filippa-k", label: "Filippa K", tier: "designer", range: "$200–$900" },
];

type PlanId = "monthly" | "quarterly" | "annual";

const PLANS = [
  {
    id: "monthly" as PlanId,
    label: "Monthly",
    pricePerMonth: "$19.99",
    originalPrice: null as string | null,
    billed: "Billed monthly, cancel anytime",
    badge: null as string | null,
    save: null as string | null,
    trial: false,
  },
  {
    id: "quarterly" as PlanId,
    label: "3-Month Plan",
    pricePerMonth: "$11.99",
    originalPrice: "$19.99" as string | null,
    billed: "$35.97 billed every 3 months",
    badge: "MOST POPULAR",
    save: "Save 40%",
    trial: false,
  },
  {
    id: "annual" as PlanId,
    label: "Annual Plan",
    pricePerMonth: "$6.99",
    originalPrice: "$19.99" as string | null,
    billed: "$83.88 billed once per year",
    badge: "BEST VALUE",
    save: "Save 65%",
    trial: true,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Body Shape SVG Silhouette
// ─────────────────────────────────────────────────────────────────────────────

function BodySilhouetteSVG({ shape, selected }: { shape: string; selected: boolean }) {
  const cx = 40;

  // Half-widths at shoulder / waist / hip for each shape
  const configs: Record<string, { s: number; w: number; h: number }> = {
    hourglass:           { s: 27, w: 12, h: 27 },
    pear:                { s: 18, w: 21, h: 33 },
    apple:               { s: 23, w: 33, h: 24 },
    rectangle:           { s: 24, w: 22, h: 24 },
    "inverted-triangle": { s: 32, w: 22, h: 17 },
  };

  const { s, w, h } = configs[shape] ?? configs.rectangle;
  const legW = 13;

  const sl = cx - s, sr = cx + s;
  const wl = cx - w, wr = cx + w;
  const hl = cx - h, hr = cx + h;

  const headY = 13;
  const headRy = 12;
  const headBottomY = headY + headRy; // 25
  const shoulderTopY = 34;
  const chestY = 52;
  const waistY = 76;
  const hipY = 98;
  const legBotY = 148;

  const fill   = selected ? "#fecdd3" : "#fce7ef";
  const stroke = selected ? "#f43f5e" : "#fda4af";

  const bodyPath = [
    `M ${cx - 6},${headBottomY}`,
    `C ${sl},${headBottomY + 4} ${sl},${shoulderTopY} ${sl},${chestY}`,
    `C ${sl},${chestY + 10} ${wl},${waistY - 6} ${wl},${waistY}`,
    `C ${wl},${waistY + 8} ${hl},${hipY - 10} ${hl},${hipY}`,
    `L ${hl},${legBotY}`,
    `L ${hl + legW},${legBotY}`,
    `L ${hl + legW},${hipY}`,
    `L ${hr - legW},${hipY}`,
    `L ${hr - legW},${legBotY}`,
    `L ${hr},${legBotY}`,
    `L ${hr},${hipY}`,
    `C ${hr},${hipY - 10} ${wr},${waistY + 8} ${wr},${waistY}`,
    `C ${wr},${waistY - 6} ${sr},${chestY + 10} ${sr},${chestY}`,
    `C ${sr},${shoulderTopY} ${sr},${headBottomY + 4} ${cx + 6},${headBottomY}`,
    `Z`,
  ].join(" ");

  return (
    <svg viewBox="0 0 80 152" className="w-full h-full" aria-hidden="true">
      <path d={bodyPath} fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx={cx} cy={headY} rx="10" ry={headRy} fill={fill} stroke={stroke} strokeWidth="1.5" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Screen Components
// ─────────────────────────────────────────────────────────────────────────────

function SplashScreen({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-rose-500 via-rose-500 to-rose-600 px-6 text-white">
      {/* Instant credibility strip — visible before any scroll */}
      <div className="pt-10 pb-2 text-center">
        <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm rounded-full px-3.5 py-1.5 mb-3">
          <span className="text-xs">⭐</span>
          <span className="text-[11px] font-semibold text-white/95 tracking-wide">
            200,000+ women transformed their wardrobe
          </span>
        </div>
        <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-white/50">
          BetterMe Style
        </p>
      </div>

      <div className="flex justify-center mb-6">
        <div className="relative w-40 h-40 rounded-[32px] bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-xl">
          <span className="text-6xl">👗</span>
          <div className="absolute -bottom-2.5 -right-2.5 bg-white text-rose-500 rounded-full px-2.5 py-1 text-[10px] font-black shadow-lg leading-none">
            160+ outfits
          </div>
        </div>
      </div>

      <div className="flex-1 text-center">
        <h1 className="text-[28px] font-extrabold leading-tight mb-3 tracking-tight">
          Stop Opening Your Closet<br />and Seeing Nothing to Wear
        </h1>
        <p className="text-rose-100 text-[15px] leading-relaxed mb-7 max-w-[300px] mx-auto">
          14 quick questions. A complete capsule wardrobe personalized to your body, life, and budget — ready in under 4 minutes.
        </p>

        <div className="space-y-2.5 text-left max-w-xs mx-auto">
          {[
            { emoji: "👗", text: "160+ outfit combinations — get dressed in minutes" },
            { emoji: "🛍️", text: "Buy only what you need — no wasted shopping" },
            { emoji: "💬", text: "AI Stylist chat — personalized advice, 24/7" },
            { emoji: "🔄", text: "Seasonal updates so you're never in a style rut" },
          ].map(({ emoji, text }) => (
            <div key={text} className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0 text-sm">
                {emoji}
              </div>
              <span className="text-rose-50 text-[13px]">{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="pb-10 pt-8">
        <PrimaryButton onClick={onNext} variant="white">
          Build My Style Plan →
        </PrimaryButton>
        <p className="text-center text-white/50 text-[11px] mt-3">
          Takes less than 4 minutes · Free to start · No credit card needed
        </p>
      </div>
    </div>
  );
}

interface SingleSelectScreenProps {
  step: number;
  title: string;
  subtitle?: string;
  options: OptionItem[];
  selected: string;
  onSelect: (id: string) => void;
  onBack: () => void;
}

function SingleSelectScreen({
  step,
  title,
  subtitle,
  options,
  selected,
  onSelect,
  onBack,
}: SingleSelectScreenProps) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <QuizHeader step={step} onBack={onBack} />

      <div className="flex-1 px-4 pt-6 pb-10 overflow-y-auto">
        <h2 className="text-[22px] font-extrabold text-gray-900 mb-1 leading-tight tracking-tight">
          {title}
        </h2>
        {subtitle ? (
          <p className="text-gray-400 text-sm mb-6 leading-snug">{subtitle}</p>
        ) : (
          <div className="mb-6" />
        )}
        <div className="space-y-2.5">
          {options.map((item) => (
            <OptionCard
              key={item.id}
              item={item}
              selected={selected === item.id}
              onClick={() => onSelect(item.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface MultiSelectScreenProps {
  step: number;
  title: string;
  subtitle?: string;
  options: OptionItem[];
  selected: string[];
  onToggle: (id: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

function MultiSelectScreen({
  step,
  title,
  subtitle,
  options,
  selected,
  onToggle,
  onContinue,
  onBack,
}: MultiSelectScreenProps) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <QuizHeader step={step} onBack={onBack} />

      <div className="flex-1 px-4 pt-6 pb-4 overflow-y-auto">
        <h2 className="text-[22px] font-extrabold text-gray-900 mb-1 leading-tight tracking-tight">
          {title}
        </h2>
        {subtitle ? (
          <p className="text-gray-400 text-sm mb-4 leading-snug">{subtitle}</p>
        ) : (
          <div className="mb-4" />
        )}
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-4">
          Select all that apply
        </p>
        <div className="space-y-2.5">
          {options.map((item) => (
            <OptionCard
              key={item.id}
              item={item}
              selected={selected.includes(item.id)}
              onClick={() => onToggle(item.id)}
              multiSelect
            />
          ))}
        </div>
      </div>

      <div className="px-4 pb-8 pt-3 bg-gray-50 border-t border-gray-100">
        <PrimaryButton onClick={onContinue} disabled={selected.length === 0}>
          Continue
        </PrimaryButton>
      </div>
    </div>
  );
}

// Visual body-type grid with SVG silhouettes
function BodyTypeScreen({
  step,
  selected,
  onSelect,
  onBack,
}: {
  step: number;
  selected: string;
  onSelect: (id: string) => void;
  onBack: () => void;
}) {
  const bodyTypes = [
    {
      id: "hourglass",
      label: "Hourglass",
      sublabel: "Equal shoulders & hips, defined waist",
    },
    {
      id: "pear",
      label: "Pear",
      sublabel: "Curvier below the waist, narrower shoulders",
    },
    {
      id: "apple",
      label: "Apple",
      sublabel: "Fuller midsection, slimmer arms & legs",
    },
    {
      id: "rectangle",
      label: "Rectangle",
      sublabel: "Similar width from shoulders to hips",
    },
    {
      id: "inverted-triangle",
      label: "Inverted Triangle",
      sublabel: "Broader shoulders, narrower hips",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <QuizHeader step={step} onBack={onBack} />

      <div className="flex-1 px-4 pt-6 pb-10 overflow-y-auto">
        <h2 className="text-[22px] font-extrabold text-gray-900 mb-1 leading-tight tracking-tight">
          What best describes your silhouette?
        </h2>
        <p className="text-gray-400 text-sm mb-6 leading-snug">
          We&apos;ll suggest cuts and styles that naturally flatter you
        </p>

        <div className="grid grid-cols-2 gap-3">
          {bodyTypes.map((bt) => {
            const isSelected = selected === bt.id;
            return (
              <button
                key={bt.id}
                onClick={() => onSelect(bt.id)}
                className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all duration-150 ${
                  isSelected
                    ? "border-rose-500 bg-rose-50 shadow-sm"
                    : "border-gray-100 bg-white hover:border-rose-200 hover:bg-rose-50/30"
                }`}
              >
                <div className="w-16 h-24 mb-2">
                  <BodySilhouetteSVG shape={bt.id} selected={isSelected} />
                </div>
                <p
                  className={`font-bold text-sm text-center leading-tight mb-0.5 ${
                    isSelected ? "text-rose-800" : "text-gray-800"
                  }`}
                >
                  {bt.label}
                </p>
                <p className="text-[10px] text-gray-400 text-center leading-snug">
                  {bt.sublabel}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Color analysis screen with large color swatches (skin tone / eye / hair)
function ColorAnalysisScreen({
  step,
  title,
  subtitle,
  options,
  selected,
  onSelect,
  onBack,
}: {
  step: number;
  title: string;
  subtitle?: string;
  options: ColorSwatchOption[];
  selected: string;
  onSelect: (id: string) => void;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <QuizHeader step={step} onBack={onBack} />

      <div className="flex-1 px-4 pt-6 pb-10 overflow-y-auto">
        <h2 className="text-[22px] font-extrabold text-gray-900 mb-1 leading-tight tracking-tight">
          {title}
        </h2>
        {subtitle ? (
          <p className="text-gray-400 text-sm mb-6 leading-snug">{subtitle}</p>
        ) : (
          <div className="mb-6" />
        )}

        <div className="space-y-2.5">
          {options.map((opt) => {
            const isSelected = selected === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => onSelect(opt.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-150 text-left ${
                  isSelected
                    ? "border-rose-500 bg-rose-50 shadow-sm"
                    : "border-gray-100 bg-white hover:border-rose-200 hover:bg-rose-50/30"
                }`}
              >
                <div
                  className="w-12 h-12 rounded-full flex-shrink-0 shadow-sm border-2 border-white/80"
                  style={{ backgroundColor: opt.color }}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-medium text-sm leading-tight ${
                      isSelected ? "text-rose-800" : "text-gray-800"
                    }`}
                  >
                    {opt.label}
                  </p>
                  {opt.sublabel && (
                    <p className="text-xs text-gray-400 mt-0.5">{opt.sublabel}</p>
                  )}
                </div>
                <div
                  className={`flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full border-2 ${
                    isSelected ? "border-rose-500 bg-rose-500" : "border-gray-300"
                  }`}
                >
                  {isSelected && <CheckMark className="w-3 h-3 text-white" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Scrollable capsule cards with heart like/unlike
function CapsuleSwipeScreen({
  step,
  likes,
  onToggleLike,
  onContinue,
  onBack,
}: {
  step: number;
  likes: string[];
  onToggleLike: (id: string) => void;
  onContinue: () => void;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <QuizHeader step={step} onBack={onBack} />

      <div className="flex-1 px-4 pt-6 pb-4 overflow-y-auto">
        <h2 className="text-[22px] font-extrabold text-gray-900 mb-1 leading-tight tracking-tight">
          Which capsule styles speak to you?
        </h2>
        <p className="text-gray-400 text-sm mb-5 leading-snug">
          Heart the ones that match your vision — we&apos;ll build your wardrobe around them
        </p>

        <div className="space-y-4">
          {CAPSULE_EXAMPLES.map((capsule) => {
            const isLiked = likes.includes(capsule.id);
            return (
              <div
                key={capsule.id}
                className={`bg-white rounded-3xl overflow-hidden border-2 shadow-sm transition-all duration-200 ${
                  isLiked ? "border-rose-300 shadow-rose-100" : "border-gray-100"
                }`}
              >
                {/* Color palette strip */}
                <div className="h-20 flex">
                  {capsule.colors.map((c, i) => (
                    <div key={i} className="flex-1" style={{ backgroundColor: c }} />
                  ))}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <span className="text-2xl flex-shrink-0">{capsule.emoji}</span>
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 text-base leading-tight">
                          {capsule.name}
                        </h3>
                        <p className="text-gray-400 text-xs mt-0.5">{capsule.description}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => onToggleLike(capsule.id)}
                      className={`flex-shrink-0 ml-2 w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-[0.9] ${
                        isLiked
                          ? "bg-rose-500 text-white shadow-md shadow-rose-200"
                          : "bg-gray-100 text-gray-400 hover:bg-rose-50 hover:text-rose-400"
                      }`}
                      aria-label={isLiked ? "Unlike" : "Like"}
                    >
                      <span className="text-lg leading-none">{isLiked ? "♥" : "♡"}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[11px] bg-rose-50 text-rose-500 font-semibold px-2.5 py-1 rounded-full">
                      {capsule.outfitCount} outfits
                    </span>
                    <span className="text-[11px] bg-gray-50 text-gray-500 px-2.5 py-1 rounded-full border border-gray-100">
                      {capsule.vibe}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {capsule.pieces.map((piece, i) => (
                      <span
                        key={i}
                        className="text-[11px] bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full border border-gray-100"
                      >
                        {piece}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-4 pb-8 pt-3 bg-gray-50 border-t border-gray-100">
        <PrimaryButton onClick={onContinue} disabled={likes.length === 0}>
          {likes.length === 0
            ? "Heart at least one capsule to continue"
            : `Continue with ${likes.length} capsule${likes.length > 1 ? "s" : ""} selected`}
        </PrimaryButton>
      </div>
    </div>
  );
}

// Brand multi-select grouped by price tier
function BrandsScreen({
  step,
  selected,
  onToggle,
  onContinue,
  onBack,
}: {
  step: number;
  selected: string[];
  onToggle: (id: string) => void;
  onContinue: () => void;
  onBack: () => void;
}) {
  const TIER_DEFS: Array<{ id: BrandTier; label: string; hint: string; emoji: string }> = [
    { id: "accessible", label: "Accessible",  hint: "$–$$",     emoji: "🛍️" },
    { id: "midrange",   label: "Mid-Range",   hint: "$$–$$$",   emoji: "👜" },
    { id: "premium",    label: "Premium",     hint: "$$$–$$$$", emoji: "✨" },
    { id: "designer",   label: "Designer",    hint: "$$$$",     emoji: "💎" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <QuizHeader step={step} onBack={onBack} />

      <div className="flex-1 px-4 pt-6 pb-4 overflow-y-auto">
        <h2 className="text-[22px] font-extrabold text-gray-900 mb-1 leading-tight tracking-tight">
          Which brands do you love or aspire to?
        </h2>
        <p className="text-gray-400 text-sm mb-5 leading-snug">
          Select your favorites — we&apos;ll build your shopping list and budget plan around them
        </p>

        {TIER_DEFS.map((tier) => {
          const tierBrands = BRAND_OPTIONS.filter((b) => b.tier === tier.id);
          return (
            <div key={tier.id} className="mb-5">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="text-base">{tier.emoji}</span>
                <span className="text-[12px] font-bold text-gray-600 uppercase tracking-wide">
                  {tier.label}
                </span>
                <span className="text-[11px] text-gray-400">{tier.hint}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {tierBrands.map((brand) => {
                  const isSelected = selected.includes(brand.id);
                  return (
                    <button
                      key={brand.id}
                      onClick={() => onToggle(brand.id)}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 text-sm font-medium transition-all active:scale-[0.96] ${
                        isSelected
                          ? "border-rose-500 bg-rose-50 text-rose-700"
                          : "border-gray-200 bg-white text-gray-600 hover:border-rose-200"
                      }`}
                    >
                      {isSelected && <CheckMark className="w-3 h-3 text-rose-500" />}
                      <span>{brand.label}</span>
                      <span
                        className={`text-[10px] ml-0.5 ${
                          isSelected ? "text-rose-400" : "text-gray-400"
                        }`}
                      >
                        {brand.range}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {selected.length > 0 && (
          <p className="text-[12px] text-rose-500 font-medium text-center mt-2 mb-1">
            {selected.length} brand{selected.length > 1 ? "s" : ""} selected
          </p>
        )}
      </div>

      <div className="px-4 pb-8 pt-3 bg-gray-50 border-t border-gray-100">
        <PrimaryButton onClick={onContinue} disabled={selected.length === 0}>
          Continue
        </PrimaryButton>
      </div>
    </div>
  );
}

function SocialProofScreen({ onNext, answers }: { onNext: () => void; answers: Answers }) {
  const goalLabels: Record<string, string> = {
    polished: "looking polished and put-together every day",
    rediscover: "rediscovering your personal style",
    body: "dressing your best for your body right now",
    simplify: "building a smarter, simpler wardrobe",
  };
  const styleLabels: Record<string, string> = {
    classic: "Classic Elegance",
    minimalist: "Modern Minimalist",
    "casual-chic": "Casual Chic",
    boho: "Boho & Relaxed",
    sophisticated: "Smart & Sophisticated",
  };

  const personalGoal = goalLabels[answers.goal];
  const personalStyle = styleLabels[answers.style];

  return (
    <div className="flex flex-col min-h-screen bg-white px-5 pt-8 pb-8">
      {/* Personalized plan-preview banner */}
      {(personalGoal || personalStyle) && (
        <div className="bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-100 rounded-2xl px-4 py-3.5 mb-6 flex items-start gap-3">
          <span className="text-2xl flex-shrink-0 mt-0.5">✨</span>
          <div>
            <p className="text-[12px] font-bold text-rose-600 mb-0.5">Your plan is being built</p>
            <p className="text-[12px] text-rose-700/80 leading-snug">
              {personalGoal && <>Focused on <strong>{personalGoal}</strong></>}
              {personalGoal && personalStyle && " · "}
              {personalStyle && <><strong>{personalStyle}</strong> aesthetic</>}
            </p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <div className="bg-rose-50 rounded-3xl px-6 py-8 mb-7 text-center">
          <p className="text-6xl font-black text-rose-500 mb-2 leading-none">87%</p>
          <p className="text-gray-600 text-sm leading-relaxed">
            of women feel significantly more confident<br />
            in their clothing within 30 days
          </p>
        </div>

        <h2 className="text-2xl font-extrabold text-gray-900 text-center mb-2 tracking-tight">
          Women Just Like You Have Already Made the Switch
        </h2>
        <p className="text-gray-400 text-sm text-center mb-7 leading-snug">
          Over 200,000 women have swapped closet overwhelm<br />for a capsule wardrobe that just works
        </p>

        <div className="space-y-3">
          {[
            {
              name: "Sandra M.",
              age: 52,
              text: "I finally stopped feeling invisible in my own closet. This app helped me dress for who I am now — and I love that woman.",
            },
            {
              name: "Caroline T.",
              age: 47,
              text: "The capsule system is a game-changer. I open my wardrobe excited to get dressed — something I haven't felt in years.",
            },
            {
              name: "Patricia H.",
              age: 61,
              text: "I used to come home from shopping feeling defeated. Now I have a plan, a list, and clothes I actually reach for.",
            },
          ].map(({ name, age, text }) => (
            <div key={name} className="bg-gray-50 rounded-2xl p-4">
              <div className="flex gap-0.5 mb-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <StarIcon key={i} filled />
                ))}
              </div>
              <p className="text-gray-700 text-[13px] leading-relaxed italic mb-2.5">
                &ldquo;{text}&rdquo;
              </p>
              <p className="text-gray-400 text-xs font-semibold">
                {name}, {age}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-gray-400">
          <div className="w-3.5 h-3.5 border-2 border-rose-200 border-t-rose-500 rounded-full animate-spin" />
          <span>Finalizing your personalized style plan...</span>
        </div>
      </div>

      <div className="pt-6">
        <PrimaryButton onClick={onNext}>Reveal My Style Plan →</PrimaryButton>
      </div>
    </div>
  );
}

function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);

  const messages = [
    "Analyzing your style profile…",
    "Identifying your most flattering silhouettes…",
    "Mapping capsule pieces to your daily life…",
    "Building your 160+ outfit combinations…",
    "Crafting your personalized shopping list…",
    "Your capsule wardrobe is ready! ✨",
  ];

  const messageIndex = Math.min(
    Math.floor((progress / 100) * (messages.length - 1)),
    messages.length - 1
  );

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setProgress(current);
      if (current >= 100) {
        clearInterval(interval);
        setTimeout(onDone, 900);
      }
    }, 38);
    return () => clearInterval(interval);
  }, [onDone]);

  return (
    <div className="flex flex-col min-h-screen bg-white items-center justify-center px-8">
      <div className="w-28 h-28 rounded-full bg-rose-50 flex items-center justify-center mb-8">
        <span className="text-6xl">✨</span>
      </div>

      <h2 className="text-2xl font-extrabold text-gray-900 text-center mb-3 tracking-tight">
        Building Your Personal Capsule Wardrobe
      </h2>

      <p className="text-gray-400 text-sm text-center mb-10 h-5 transition-all duration-500">
        {messages[messageIndex]}
      </p>

      <div className="w-full bg-gray-100 rounded-full h-2.5 mb-3 overflow-hidden">
        <div
          className="h-full bg-rose-500 rounded-full transition-all duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="text-rose-500 font-bold text-lg">{progress}%</span>
    </div>
  );
}

const PAYWALL_FAQS = [
  {
    q: "Is this really personalised to me?",
    a: "Yes. Your plan is built from your 14 quiz answers — your body shape, lifestyle, colour palette, budget, and preferred brands. No two plans are the same.",
  },
  {
    q: "What if I'm not happy with my results?",
    a: "We offer a 30-day money-back guarantee, no questions asked. If BetterMe Style isn't for you, we'll refund 100% of your payment — immediately.",
  },
  {
    q: "How is this different from free style advice online?",
    a: "Generic tips don't know your body, budget, or life. Your plan gives you an exact shopping list, 160+ outfit combinations for your real occasions, and on-demand AI styling support.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Absolutely — cancel in one tap from the app or email us. No hidden fees, no lock-in.",
  },
  {
    q: "Will I be charged during the free trial?",
    a: "No. Your 7-day free trial on the Annual Plan starts today with zero charge. Cancel before the trial ends and you owe nothing.",
  },
];

const PLAN_PER_DAY: Record<PlanId, string> = {
  monthly: "$0.67",
  quarterly: "$0.40",
  annual: "$0.23",
};

function PaywallScreen({ answers }: { answers: Answers }) {
  const [plan, setPlan] = useState<PlanId>("annual");
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(15 * 60);

  const selectedPlan = PLANS.find((p) => p.id === plan)!;

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const handleStart = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  const goalHeadlines: Record<string, string> = {
    polished: "Look Polished Every Day",
    rediscover: "Rediscover Your Style",
    body: "Dress Your Best Body",
    simplify: "Your Smarter Wardrobe",
  };
  const styleLabels: Record<string, string> = {
    classic: "Classic Elegance",
    minimalist: "Modern Minimalist",
    "casual-chic": "Casual Chic",
    boho: "Boho & Relaxed",
    sophisticated: "Smart & Sophisticated",
  };

  const personalHeadline = goalHeadlines[answers.goal] ?? "Simple Dressing, Every Day";
  const personalStyle = styleLabels[answers.style];

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-rose-50 via-white to-white">
      {/* Urgency banner */}
      <div className={`text-white text-center py-2.5 px-4 transition-colors ${timeLeft === 0 ? "bg-gray-400" : "bg-rose-500"}`}>
        <p className="text-[12px] font-bold tracking-wide">
          {timeLeft === 0
            ? "⚠️ Offer expired — prices may change soon"
            : <>⏰ Special launch offer expires in <span className="font-black text-[14px] tabular-nums">{formatTime(timeLeft)}</span></>}
        </p>
      </div>

      {/* Personalized hero */}
      <div className="px-6 pt-6 pb-4 text-center">
        <div className="inline-flex items-center gap-1.5 bg-rose-100 text-rose-600 rounded-full px-4 py-1.5 text-[11px] font-bold mb-4 tracking-wide uppercase">
          🎉 Your Capsule Wardrobe Is Ready
        </div>
        <h1 className="text-[26px] font-extrabold text-gray-900 leading-tight mb-1.5 tracking-tight">
          {personalHeadline}
        </h1>
        <p className="text-gray-400 text-sm leading-snug">
          {personalStyle
            ? <>Your <strong className="text-gray-600">{personalStyle}</strong> plan is personalized to your body, life &amp; budget</>
            : <>Based on your answers, we&apos;ve built a wardrobe plan tailored to your life, your body, and your budget</>}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Feature grid */}
        <div className="px-5 mb-5">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
            Everything in your personal plan
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { emoji: "👗", title: "Capsule Wardrobes", desc: "Built around your real life" },
              { emoji: "✨", title: "160+ Outfits", desc: "Get dressed in 5 minutes" },
              { emoji: "🛍️", title: "Smart Shop List", desc: "Buy only what you need" },
              { emoji: "💬", title: "AI Stylist Chat", desc: "24/7 personalized advice" },
              { emoji: "📅", title: "Seasonal Updates", desc: "Never stuck in a style rut" },
              { emoji: "🎨", title: "Color Analysis", desc: "Colors that make you glow" },
            ].map(({ emoji, title, desc }) => (
              <div
                key={title}
                className="bg-white rounded-2xl p-3.5 flex items-center gap-2.5 shadow-sm border border-gray-50"
              >
                <span className="text-xl flex-shrink-0">{emoji}</span>
                <div>
                  <p className="text-[12px] font-semibold text-gray-800 leading-tight">{title}</p>
                  <p className="text-[11px] text-gray-400 leading-tight">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Plan picker */}
        <div className="px-5 mb-5">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
            Choose your plan
          </p>
          <div className="space-y-2.5">
            {PLANS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPlan(p.id)}
                className={`w-full p-4 rounded-2xl border-2 text-left transition-all relative ${
                  plan === p.id
                    ? "border-rose-500 bg-rose-50"
                    : "border-gray-100 bg-white hover:border-rose-200"
                }`}
              >
                {p.badge && (
                  <span
                    className={`absolute -top-2.5 left-4 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      p.id === "annual"
                        ? "bg-rose-500 text-white"
                        : "bg-amber-400 text-white"
                    }`}
                  >
                    {p.badge}
                  </span>
                )}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-semibold text-sm ${
                          plan === p.id ? "text-rose-800" : "text-gray-800"
                        }`}
                      >
                        {p.label}
                      </span>
                      {p.save && (
                        <span className="text-[11px] font-bold text-rose-500 bg-rose-100 px-2 py-0.5 rounded-full">
                          {p.save}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5">{p.billed}</p>
                    {p.trial && (
                      <p className="text-[11px] text-rose-500 font-semibold mt-0.5">
                        ✓ 7-day free trial included
                      </p>
                    )}
                  </div>
                  <div className="text-right ml-3 flex-shrink-0">
                    {p.originalPrice && (
                      <p className="text-[11px] text-gray-300 line-through leading-none mb-0.5">
                        {p.originalPrice}
                      </p>
                    )}
                    <p
                      className={`text-xl font-black leading-tight ${
                        plan === p.id ? "text-rose-600" : "text-gray-800"
                      }`}
                    >
                      {p.pricePerMonth}
                    </p>
                    <p className="text-[10px] text-gray-400">per month</p>
                    <p className={`text-[10px] font-semibold mt-0.5 ${plan === p.id ? "text-rose-400" : "text-gray-400"}`}>
                      {PLAN_PER_DAY[p.id]}/day
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {/* Per-day context nudge */}
          <p className="text-[11px] text-gray-400 text-center mt-2.5">
            That&apos;s less than a coffee ☕ — for a wardrobe you&apos;ll actually love
          </p>
        </div>

        {/* Trust badges */}
        <div className="px-5 mb-5">
          <div className="flex items-stretch gap-2">
            {[
              { icon: "🔒", text: "Secure checkout" },
              { icon: "↩️", text: "30-day money-back guarantee" },
              { icon: "✕", text: "Cancel anytime" },
            ].map(({ icon, text }) => (
              <div
                key={text}
                className="flex-1 flex flex-col items-center gap-1 bg-gray-50 rounded-2xl py-3 px-2"
              >
                <span className="text-lg">{icon}</span>
                <p className="text-[10px] font-semibold text-gray-500 text-center leading-tight">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* What happens next — removes post-purchase anxiety */}
        <div className="px-5 mb-5">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
            What happens after you start
          </p>
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {[
              { step: "1", icon: "🔓", title: "Instant access", desc: "Your personal style plan opens immediately — no waiting." },
              { step: "2", icon: "👗", title: "Explore your capsule", desc: "Browse 160+ outfit combinations built just for you." },
              { step: "3", icon: "🛍️", title: "Shop with confidence", desc: "Use your exact shopping list — buy only what you need." },
            ].map(({ step, icon, title, desc }, i, arr) => (
              <div key={step} className={`flex items-start gap-3 px-4 py-3.5 ${i < arr.length - 1 ? "border-b border-gray-50" : ""}`}>
                <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-base leading-none">{icon}</span>
                </div>
                <div>
                  <p className="text-[12px] font-bold text-gray-800 leading-tight">{title}</p>
                  <p className="text-[11px] text-gray-400 leading-snug mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Paywall testimonials */}
        <div className="px-5 mb-5">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
            What members say
          </p>
          <div className="space-y-2.5">
            {[
              {
                name: "Janet R.",
                age: 54,
                text: "Worth every penny. I've spent hundreds on clothes I never wore — this app saved me from buying more wrong pieces.",
              },
              {
                name: "Michelle K.",
                age: 48,
                text: "I was skeptical about paying, but the free trial convinced me instantly. I've referred four friends already.",
              },
            ].map(({ name, age, text }) => (
              <div key={name} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                <div className="flex gap-0.5 mb-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <StarIcon key={i} filled />
                  ))}
                </div>
                <p className="text-gray-700 text-[12px] leading-relaxed italic mb-2">
                  &ldquo;{text}&rdquo;
                </p>
                <p className="text-gray-400 text-[11px] font-semibold">
                  {name}, {age}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="px-5 mb-8">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">
            Common questions
          </p>
          <div className="space-y-2">
            {PAYWALL_FAQS.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left"
                >
                  <span className="text-[13px] font-semibold text-gray-800 pr-3 leading-snug">
                    {faq.q}
                  </span>
                  <span
                    className={`text-gray-400 flex-shrink-0 text-xs transition-transform duration-200 ${
                      openFaq === i ? "rotate-180" : ""
                    }`}
                  >
                    ▾
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 pt-0 text-[12px] text-gray-500 leading-relaxed border-t border-gray-50">
                    <div className="pt-3">{faq.a}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky CTA footer */}
      <div className="px-5 pb-10 pt-3 border-t border-gray-100 bg-white">
        <button
          onClick={handleStart}
          disabled={loading}
          className={`w-full py-4 rounded-2xl font-bold text-lg text-white transition-all active:scale-[0.98] shadow-lg shadow-rose-100 ${
            loading ? "bg-rose-300" : "bg-rose-500 hover:bg-rose-600"
          }`}
        >
          {loading
            ? "Processing…"
            : selectedPlan.trial
            ? "Start My Free 7-Day Trial →"
            : "Get My Style Plan →"}
        </button>

        <div className="flex items-center justify-center gap-1.5 mt-3">
          <span className="text-[11px]">🛡️</span>
          <p className="text-center text-gray-400 text-[10px] leading-relaxed">
            200,000+ women trust BetterMe Style · 30-day money-back guarantee
          </p>
        </div>

        <p className="text-center text-gray-300 text-[10px] mt-2 leading-relaxed px-4">
          By continuing you agree to our Terms of Service and Privacy Policy.
          Subscription auto-renews at the end of each period unless cancelled.
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Quiz Orchestrator
// ─────────────────────────────────────────────────────────────────────────────

export default function Quiz() {
  const [screenIdx, setScreenIdx] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const [answers, setAnswers] = useState<Answers>({ ...EMPTY_ANSWERS });

  const currentScreen = FLOW[screenIdx];

  const goNext = useCallback(() => {
    setScreenIdx((i) => Math.min(i + 1, FLOW.length - 1));
    setAnimKey((k) => k + 1);
  }, []);

  const goBack = useCallback(() => {
    setScreenIdx((i) => Math.max(i - 1, 0));
    setAnimKey((k) => k + 1);
  }, []);

  const handleSingleSelect = useCallback(
    (key: keyof Omit<Answers, "occasions" | "capsuleLikes" | "brands">, value: string) => {
      setAnswers((prev) => ({ ...prev, [key]: value }));
      setTimeout(goNext, 340);
    },
    [goNext]
  );

  const toggleOccasion = useCallback((id: string) => {
    setAnswers((prev) => ({
      ...prev,
      occasions: prev.occasions.includes(id)
        ? prev.occasions.filter((o) => o !== id)
        : [...prev.occasions, id],
    }));
  }, []);

  const toggleCapsuleLike = useCallback((id: string) => {
    setAnswers((prev) => ({
      ...prev,
      capsuleLikes: prev.capsuleLikes.includes(id)
        ? prev.capsuleLikes.filter((l) => l !== id)
        : [...prev.capsuleLikes, id],
    }));
  }, []);

  const toggleBrand = useCallback((id: string) => {
    setAnswers((prev) => ({
      ...prev,
      brands: prev.brands.includes(id)
        ? prev.brands.filter((b) => b !== id)
        : [...prev.brands, id],
    }));
  }, []);

  const renderScreen = () => {
    switch (currentScreen) {
      case "splash":
        return <SplashScreen onNext={goNext} />;

      case "age":
        return (
          <SingleSelectScreen
            step={getStep("age")!}
            title="How old are you?"
            subtitle="We tailor your plan to celebrate the woman you are right now"
            options={AGE_OPTIONS}
            selected={answers.age}
            onSelect={(id) => handleSingleSelect("age", id)}
            onBack={goBack}
          />
        );

      case "goal":
        return (
          <SingleSelectScreen
            step={getStep("goal")!}
            title="What's your main style goal right now?"
            subtitle="Your goal shapes every capsule and outfit we build for you"
            options={GOAL_OPTIONS}
            selected={answers.goal}
            onSelect={(id) => handleSingleSelect("goal", id)}
            onBack={goBack}
          />
        );

      case "challenge":
        return (
          <SingleSelectScreen
            step={getStep("challenge")!}
            title="What's your biggest style challenge?"
            subtitle="You're not alone — this is exactly what we're here to fix"
            options={CHALLENGE_OPTIONS}
            selected={answers.challenge}
            onSelect={(id) => handleSingleSelect("challenge", id)}
            onBack={goBack}
          />
        );

      case "body":
        return (
          <BodyTypeScreen
            step={getStep("body")!}
            selected={answers.body}
            onSelect={(id) => handleSingleSelect("body", id)}
            onBack={goBack}
          />
        );

      case "occasions":
        return (
          <MultiSelectScreen
            step={getStep("occasions")!}
            title="Where do you need to look your best?"
            subtitle="We'll build capsules around your actual life"
            options={OCCASION_OPTIONS}
            selected={answers.occasions}
            onToggle={toggleOccasion}
            onContinue={goNext}
            onBack={goBack}
          />
        );

      case "skin-tone":
        return (
          <ColorAnalysisScreen
            step={getStep("skin-tone")!}
            title="What's your skin tone?"
            subtitle="Select the option closest to your natural complexion"
            options={SKIN_TONE_OPTIONS}
            selected={answers.skinTone}
            onSelect={(id) => handleSingleSelect("skinTone", id)}
            onBack={goBack}
          />
        );

      case "eye-color":
        return (
          <ColorAnalysisScreen
            step={getStep("eye-color")!}
            title="What's your eye color?"
            subtitle="Pick the shade closest to your natural eye color"
            options={EYE_COLOR_OPTIONS}
            selected={answers.eyeColor}
            onSelect={(id) => handleSingleSelect("eyeColor", id)}
            onBack={goBack}
          />
        );

      case "hair-color":
        return (
          <ColorAnalysisScreen
            step={getStep("hair-color")!}
            title="What's your natural hair color?"
            subtitle="Choose your current or most recent natural shade"
            options={HAIR_COLOR_OPTIONS}
            selected={answers.hairColor}
            onSelect={(id) => handleSingleSelect("hairColor", id)}
            onBack={goBack}
          />
        );

      case "style":
        return (
          <SingleSelectScreen
            step={getStep("style")!}
            title="Which style aesthetic resonates with you?"
            options={STYLE_OPTIONS}
            selected={answers.style}
            onSelect={(id) => handleSingleSelect("style", id)}
            onBack={goBack}
          />
        );

      case "capsule-swipe":
        return (
          <CapsuleSwipeScreen
            step={getStep("capsule-swipe")!}
            likes={answers.capsuleLikes}
            onToggleLike={toggleCapsuleLike}
            onContinue={goNext}
            onBack={goBack}
          />
        );

      case "social-proof":
        return <SocialProofScreen onNext={goNext} answers={answers} />;

      case "fit":
        return (
          <SingleSelectScreen
            step={getStep("fit")!}
            title="What fit goal matters most to you?"
            subtitle="We'll prioritize pieces that work with your body, not against it"
            options={FIT_OPTIONS}
            selected={answers.fit}
            onSelect={(id) => handleSingleSelect("fit", id)}
            onBack={goBack}
          />
        );

      case "shopping":
        return (
          <SingleSelectScreen
            step={getStep("shopping")!}
            title="How do you typically approach shopping?"
            subtitle="We'll replace the overwhelm with a clear list of exactly what to buy"
            options={SHOPPING_OPTIONS}
            selected={answers.shopping}
            onSelect={(id) => handleSingleSelect("shopping", id)}
            onBack={goBack}
          />
        );

      case "brands":
        return (
          <BrandsScreen
            step={getStep("brands")!}
            selected={answers.brands}
            onToggle={toggleBrand}
            onContinue={goNext}
            onBack={goBack}
          />
        );

      case "budget":
        return (
          <SingleSelectScreen
            step={getStep("budget")!}
            title="What's your typical seasonal fashion budget?"
            subtitle="We'll curate options that respect your investment"
            options={BUDGET_OPTIONS}
            selected={answers.budget}
            onSelect={(id) => handleSingleSelect("budget", id)}
            onBack={goBack}
          />
        );

      case "loading":
        return <LoadingScreen onDone={goNext} />;

      case "paywall":
        return <PaywallScreen answers={answers} />;

      default:
        return null;
    }
  };

  return (
    <div key={animKey} className="quiz-screen">
      {renderScreen()}
    </div>
  );
}
