"use client";

import React, {
  useState,
  useMemo,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import { useCart } from "@/context/CartContext";
import {
  products,
  categories,
  type Product,
} from "@/data/products";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  MessageCircle,
  Search,
  X,
  ShoppingCart,
} from "lucide-react";

type PageKind = 0 | 1 | 2; // 0: Product Visual, 1: Clinical Details, 2: Add to Cart

interface BookPage {
  key: string;
  product: Product;
  productIndex: number;
  kind: PageKind;
  flatIndex: number;
}

interface TurnState {
  baseIndex: number;
  dir: 1 | -1; // 1 = forward (next page), -1 = backward (previous page)
}

function getWhatsAppLink(product: Product) {
  const message = `Inquiry regarding ${product.name} (${product.compositionSummary}). Please provide availability and dispatch details.`;
  return `https://wa.me/919493504671?text=${encodeURIComponent(message)}`;
}

interface ProductTheme {
  primary: string;
  secondary: string;
  tint: string;
  motif: "wave" | "rings" | "chevron" | "ribbon";
  baseName: string;
  suffix: string;
}

const PRODUCT_THEMES: Record<string, ProductTheme> = {
  "naprovin-d": {
    primary: "#5da31e",
    secondary: "#1d5ba6",
    tint: "#f3faea",
    motif: "wave",
    baseName: "Naprovin-",
    suffix: "D",
  },
  "etolap-400": {
    primary: "#ea580c",
    secondary: "#374151",
    tint: "#fff5ee",
    motif: "wave",
    baseName: "Etolap-",
    suffix: "400",
  },
  "ecidom-40": {
    primary: "#439ca3",
    secondary: "#9bb73d",
    tint: "#eef9f9",
    motif: "rings",
    baseName: "Ecidom",
    suffix: "40",
  },
  "ecidom-d-fast": {
    primary: "#004a99",
    secondary: "#f36f21",
    tint: "#eef5fc",
    motif: "ribbon",
    baseName: "Ecidom-",
    suffix: "D Fast",
  },
  "brivrab-isr": {
    primary: "#0d2f81",
    secondary: "#00a69c",
    tint: "#edf3fb",
    motif: "chevron",
    baseName: "Brivrab-",
    suffix: "ISR",
  },
  "brivacef-500": {
    primary: "#1a4e9b",
    secondary: "#8c2d8f",
    tint: "#f3f1fa",
    motif: "wave",
    baseName: "Brivacef",
    suffix: "500",
  },
  "preganex-m": {
    primary: "#0066b3",
    secondary: "#6db33f",
    tint: "#edf6fc",
    motif: "wave",
    baseName: "Preganex",
    suffix: "M",
  },
  "pregacare-nt": {
    primary: "#5c433a",
    secondary: "#e69a1d",
    tint: "#f9f4ef",
    motif: "chevron",
    baseName: "Pregacare",
    suffix: "NT",
  },
  "brivamag-qc": {
    primary: "#1f8a7c",
    secondary: "#ef7c4d",
    tint: "#edf7f5",
    motif: "ribbon",
    baseName: "Brivamag-",
    suffix: "QC",
  },
  "be-nutri": {
    primary: "#0080cc",
    secondary: "#00337c",
    tint: "#edf6fc",
    motif: "wave",
    baseName: "Be-",
    suffix: "Nutri",
  },
};

function getProductTheme(product: Product): ProductTheme {
  return (
    PRODUCT_THEMES[product.slug.toLowerCase()] ?? {
      primary: "#0d3b20",
      secondary: "#0f766e",
      tint: "#f2f8f4",
      motif: "wave",
      baseName: product.name,
      suffix: "",
    }
  );
}

function BrandBackdrop({ theme }: { theme: ProductTheme }) {
  if (theme.motif === "rings") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full select-none"
      >
        <defs>
          <radialGradient id="bgGlowRings" cx="25%" cy="40%" r="65%">
            <stop offset="0%" stopColor={theme.primary} stopOpacity="0.16" />
            <stop offset="100%" stopColor={theme.tint} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="600" fill="url(#bgGlowRings)" />
        <circle cx="150" cy="140" r="190" fill="none" stroke={theme.primary} strokeOpacity="0.16" strokeWidth="1.5" />
        <circle cx="150" cy="140" r="145" fill="none" stroke={theme.secondary} strokeOpacity="0.18" strokeWidth="1.5" />
        <circle cx="150" cy="140" r="100" fill="none" stroke={theme.primary} strokeOpacity="0.12" strokeWidth="1.5" />
        <circle cx="720" cy="520" r="210" fill={theme.secondary} fillOpacity="0.09" />
        <rect x="0" y="586" width="400" height="14" fill={theme.primary} fillOpacity="0.82" />
        <rect x="400" y="586" width="400" height="14" fill={theme.secondary} fillOpacity="0.85" />
      </svg>
    );
  }

  if (theme.motif === "chevron") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 800 600"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full select-none"
      >
        <polygon points="0,0 280,0 0,250" fill={theme.primary} fillOpacity="0.09" />
        <polygon points="800,0 800,260 560,0" fill={theme.secondary} fillOpacity="0.11" />
        <polygon points="0,600 0,430 240,600" fill={theme.primary} fillOpacity="0.14" />
        <polygon points="0,510 0,475 180,600 130,600" fill={theme.secondary} fillOpacity="0.65" />
        <polygon points="800,600 500,600 800,400" fill={theme.primary} fillOpacity="0.08" />
        <rect x="0" y="586" width="800" height="14" fill={theme.primary} fillOpacity="0.82" />
        <rect x="520" y="586" width="280" height="14" fill={theme.secondary} fillOpacity="0.92" />
      </svg>
    );
  }

  if (theme.motif === "ribbon") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 800 600"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full select-none"
      >
        <path d="M0,0 L800,0 L800,64 C600,110 260,30 0,92 Z" fill={theme.primary} fillOpacity="0.11" />
        <path d="M800,460 C680,470 590,520 500,600 L800,600 Z" fill={theme.secondary} fillOpacity="0.13" />
        <path d="M0,525 C220,500 460,545 800,510 L800,600 L0,600 Z" fill={theme.primary} fillOpacity="0.06" />
        <rect x="0" y="584" width="440" height="16" fill={theme.primary} fillOpacity="0.88" />
        <rect x="440" y="584" width="360" height="16" fill={theme.secondary} fillOpacity="0.9" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 600"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 w-full h-full select-none"
    >
      <path d="M0,0 L340,0 C220,85 110,145 0,270 Z" fill={theme.primary} fillOpacity="0.10" />
      <path d="M0,0 L240,0 C160,65 85,120 0,210 Z" fill={theme.secondary} fillOpacity="0.09" />
      <path d="M800,600 L420,600 C540,515 670,455 800,320 Z" fill={theme.secondary} fillOpacity="0.09" />
      <path d="M0,552 C220,512 520,598 800,522 L800,600 L0,600 Z" fill={theme.primary} fillOpacity="0.15" />
      <path d="M0,574 C240,540 520,604 800,550 L800,600 L0,600 Z" fill={theme.secondary} fillOpacity="0.22" />
      <path d="M0,584 C260,558 530,612 800,574 L800,600 L0,600 Z" fill={theme.primary} fillOpacity="0.86" />
    </svg>
  );
}

function BrandWordmark({
  theme,
  size = "lg",
}: {
  theme: ProductTheme;
  size?: "xl" | "lg" | "md";
}) {
  const textClass =
    size === "xl"
      ? "text-4xl sm:text-5xl lg:text-6xl xl:text-7xl landscape:text-4xl sm:landscape:text-5xl"
      : size === "lg"
      ? "text-3xl sm:text-4xl lg:text-5xl xl:text-6xl landscape:text-3xl sm:landscape:text-4xl"
      : "text-2xl sm:text-3xl lg:text-4xl landscape:text-2xl";
  const badgeClass =
    size === "xl"
      ? "text-3xl sm:text-4xl lg:text-5xl xl:text-6xl landscape:text-3xl sm:landscape:text-4xl px-4 py-1 rounded-xl"
      : size === "lg"
      ? "text-2xl sm:text-3xl lg:text-4xl xl:text-5xl landscape:text-2xl sm:landscape:text-3xl px-3.5 py-0.5 rounded-xl"
      : "text-xl sm:text-2xl lg:text-3xl landscape:text-xl px-3 py-0.5 rounded-lg";

  return (
    <span className="inline-flex items-baseline flex-wrap gap-1.5 font-display font-black tracking-tight leading-none">
      <span className={textClass} style={{ color: theme.primary }}>
        {theme.baseName}
      </span>
      {theme.suffix && (
        <span
          className={`${badgeClass} text-white shadow-sm italic font-extrabold tracking-tight`}
          style={{ backgroundColor: theme.secondary }}
        >
          {theme.suffix}
        </span>
      )}
    </span>
  );
}

interface BookPageSurfaceProps {
  page: BookPage;
  qty: number;
  totalItems: number;
  onAdd: (product: Product) => void;
  onUpdateQty: (id: number, qty: number) => void;
  onRemove: (id: number) => void;
  onOpenCart: () => void;
}

const BookPageSurface = React.memo(function BookPageSurface({
  page,
  qty,
  totalItems,
  onAdd,
  onUpdateQty,
  onRemove,
  onOpenCart,
}: BookPageSurfaceProps) {
  const theme = getProductTheme(page.product);

  if (page.kind === 0) {
    return (
      <div
        className="w-full h-full relative overflow-hidden flex flex-col landscape:grid landscape:grid-cols-12 md:grid md:grid-cols-12"
        style={{
          background: `linear-gradient(135deg, #ffffff 0%, ${theme.tint} 100%)`,
        }}
      >
        <BrandBackdrop theme={theme} />

        {/* Big Full-Page Product Visual */}
        <div className="relative z-10 flex-1 min-h-0 landscape:col-span-7 md:col-span-7 flex items-center justify-center p-4 sm:p-8 lg:p-10 landscape:p-4">
          <div className="relative w-full h-full min-h-[260px] sm:min-h-[340px] landscape:min-h-0 flex items-center justify-center">
            <Image
              src={page.product.image}
              alt={page.product.name}
              fill
              unoptimized
              priority
              draggable={false}
              className="object-contain select-none pointer-events-none drop-shadow-[0_18px_28px_rgba(15,23,42,0.18)] scale-[1.06] sm:scale-[1.12] landscape:scale-[1.08]"
            />
          </div>
        </div>

        {/* Highlighted Brand Name & Composition */}
        <div className="relative z-10 shrink-0 landscape:col-span-5 md:col-span-5 flex flex-col justify-center px-6 pb-8 pt-2 sm:px-10 sm:pb-10 lg:pr-16 lg:pl-4 landscape:p-6 text-center landscape:text-left md:text-left">
          <div className="space-y-2.5 sm:space-y-4">
            <div className="flex items-center justify-center landscape:justify-start md:justify-start gap-2">
              <span
                className="text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full text-white"
                style={{ backgroundColor: theme.primary }}
              >
                {page.product.category}
              </span>
              <span
                className={`text-[10px] sm:text-xs font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  page.product.prescriptionType === "Rx"
                    ? "bg-red-50 border-red-200 text-red-700"
                    : "bg-emerald-50 border-emerald-200 text-emerald-800"
                }`}
              >
                {page.product.prescriptionType}
              </span>
            </div>

            <div className="flex justify-center landscape:justify-start md:justify-start">
              <h1 className="sr-only">{page.product.name}</h1>
              <BrandWordmark theme={theme} size="xl" />
            </div>

            <div
              className="h-1 w-16 rounded-full mx-auto landscape:mx-0 md:mx-0"
              style={{
                background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
              }}
            />

            <p className="text-lg sm:text-2xl lg:text-3xl landscape:text-lg sm:landscape:text-xl font-extrabold text-slate-900 leading-snug">
              {page.product.compositionSummary}
            </p>

            <p className="text-sm sm:text-base lg:text-xl text-slate-600 font-bold">
              {page.product.dosageForm} Formulation
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (page.kind === 1) {
    return (
      <div
        className="w-full h-full relative overflow-y-auto select-auto"
        style={{
          background: `linear-gradient(150deg, #ffffff 0%, ${theme.tint} 100%)`,
        }}
      >
        <BrandBackdrop theme={theme} />

        <div className="relative z-10 w-full min-h-full flex flex-col justify-center gap-5 sm:gap-6 px-5 py-6 pb-10 sm:px-9 sm:py-8 sm:pb-12 lg:grid lg:grid-cols-2 lg:gap-0 lg:p-0 landscape:grid landscape:grid-cols-2 landscape:gap-0 landscape:p-0 lg:divide-x landscape:divide-x divide-stone-200/70">
          {/* Left Page / Top Band: Highlighted Brand Identity, Packshot (Portrait) & Overview */}
          <div className="lg:py-12 lg:pl-16 lg:pr-10 landscape:p-5 flex flex-col justify-center space-y-4 sm:space-y-5">
            <div
              className="pb-4 border-b-2 flex items-center justify-between gap-4"
              style={{ borderColor: `${theme.primary}33` }}
            >
              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="sr-only">{page.product.name}</h2>
                  <BrandWordmark theme={theme} size="lg" />
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                      page.product.prescriptionType === "Rx"
                        ? "bg-red-50 border-red-200 text-red-700"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                    }`}
                  >
                    {page.product.prescriptionType}
                  </span>
                </div>
                <p className="text-sm sm:text-base lg:text-xl xl:text-2xl font-bold text-slate-800 leading-snug">
                  {page.product.composition}
                </p>
              </div>

              {/* Compact Packshot on Portrait Phone & Tablet for instant doctor visual recall */}
              <div className="relative shrink-0 h-20 w-24 sm:h-28 sm:w-36 lg:hidden landscape:hidden flex items-center justify-center">
                <Image
                  src={page.product.image}
                  alt={page.product.name}
                  fill
                  unoptimized
                  priority
                  draggable={false}
                  className="object-contain select-none pointer-events-none drop-shadow-[0_10px_16px_rgba(15,23,42,0.16)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 landscape:grid-cols-1 gap-3 sm:gap-4 lg:gap-5">
              <div
                className="rounded-2xl bg-white/92 border border-stone-200/80 p-4 sm:p-5 lg:p-6 shadow-xs space-y-2 border-t-4"
                style={{ borderTopColor: theme.primary }}
              >
                <span
                  className="text-xs sm:text-sm lg:text-base font-black uppercase tracking-[0.14em] block"
                  style={{ color: theme.primary }}
                >
                  Therapeutic Focus
                </span>
                <p className="text-base sm:text-lg lg:text-2xl xl:text-3xl font-black text-slate-950 leading-tight">
                  {page.product.therapeuticUse.focus}
                </p>
                <p className="text-sm sm:text-base lg:text-lg xl:text-xl text-slate-700 font-semibold leading-snug">
                  {page.product.therapeuticUse.primaryCondition}
                </p>
              </div>

              <div
                className="rounded-2xl bg-white/92 border border-stone-200/80 p-4 sm:p-5 lg:p-6 shadow-xs space-y-2 border-t-4"
                style={{ borderTopColor: theme.secondary }}
              >
                <span
                  className="text-xs sm:text-sm lg:text-base font-black uppercase tracking-[0.14em] block"
                  style={{ color: theme.secondary }}
                >
                  Clinical Overview
                </span>
                <p className="text-sm sm:text-base lg:text-lg xl:text-xl text-slate-800 leading-relaxed font-semibold">
                  {page.product.shortDescription}
                </p>
              </div>
            </div>
          </div>

          {/* Right Page / Bottom Band: Doctor-Clear Indications & How It Works */}
          <div className="lg:py-10 lg:pl-10 lg:pr-14 landscape:p-6 flex flex-col justify-center space-y-4 lg:space-y-6">
            <div
              className="rounded-2xl border-2 p-4 sm:p-5 lg:p-6 space-y-3.5 lg:space-y-4 bg-white/85 backdrop-blur-xs shadow-sm"
              style={{ borderColor: `${theme.primary}38` }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-block w-3 h-3 lg:w-3.5 lg:h-3.5 rounded-full"
                    style={{ backgroundColor: theme.secondary }}
                  />
                  <span
                    className="text-sm sm:text-base lg:text-xl xl:text-2xl font-black uppercase tracking-[0.14em]"
                    style={{ color: theme.primary }}
                  >
                    Indications
                  </span>
                </div>
                <span
                  className="text-xs lg:text-sm font-extrabold uppercase tracking-wider px-3 py-1 rounded-full text-white"
                  style={{ backgroundColor: theme.primary }}
                >
                  {page.product.dosageForm}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-3.5">
                {page.product.uses.map((use, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3.5 bg-white rounded-xl px-4 py-3 lg:px-5 lg:py-4 shadow-sm border border-stone-200/90 border-l-[6px]"
                    style={{ borderLeftColor: idx % 2 === 0 ? theme.primary : theme.secondary }}
                  >
                    <span
                      className="h-2.5 w-2.5 lg:h-3 lg:w-3 rounded-full shrink-0"
                      style={{ backgroundColor: idx % 2 === 0 ? theme.primary : theme.secondary }}
                    />
                    <span className="text-sm sm:text-base lg:text-xl xl:text-2xl font-extrabold text-slate-950 leading-snug">
                      {use}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white/92 border border-stone-200/80 p-4 sm:p-5 lg:p-6 shadow-xs space-y-2">
              <span
                className="text-xs sm:text-sm lg:text-base font-black uppercase tracking-[0.14em] block"
                style={{ color: theme.primary }}
              >
                How It Works
              </span>
              <p className="text-sm sm:text-base lg:text-lg xl:text-xl text-slate-800 leading-relaxed font-semibold">
                {page.product.therapeuticUse.clinicalSummary}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full relative overflow-y-auto"
      style={{
        background: `linear-gradient(135deg, #ffffff 0%, ${theme.tint} 100%)`,
      }}
    >
      <BrandBackdrop theme={theme} />

      <div className="relative z-10 w-full min-h-full flex flex-col justify-center gap-6 px-5 py-6 pb-10 sm:px-10 sm:py-8 lg:grid lg:grid-cols-2 lg:gap-0 lg:p-0 landscape:grid landscape:grid-cols-2 landscape:gap-0 landscape:p-0 lg:divide-x landscape:divide-x divide-stone-200/70">
        {/* Left Page: Product Summary */}
        <div className="lg:p-12 landscape:p-5 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative h-52 w-52 sm:h-72 sm:w-72 landscape:h-36 landscape:w-36 flex items-center justify-center">
            <Image
              src={page.product.image}
              alt={page.product.name}
              fill
              unoptimized
              priority
              draggable={false}
              className="object-contain select-none pointer-events-none drop-shadow-[0_14px_22px_rgba(15,23,42,0.16)] scale-105"
            />
          </div>
          <div className="space-y-1.5 max-w-sm">
            <h2 className="sr-only">{page.product.name}</h2>
            <BrandWordmark theme={theme} size="md" />
            <p className="text-sm sm:text-base lg:text-lg text-slate-700 font-bold">
              {page.product.compositionSummary}
            </p>
          </div>
        </div>

        {/* Right Page: Order Controls */}
        <div className="lg:p-12 landscape:p-5 flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto space-y-3.5 bg-white/85 border border-stone-200/80 rounded-2xl p-5 shadow-sm backdrop-blur-xs">
            {qty > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-[#0d3b20] px-4 py-3 text-white">
                  <button
                    type="button"
                    onClick={() => {
                      if (qty === 1) onRemove(page.product.id);
                      else onUpdateQty(page.product.id, qty - 1);
                    }}
                    className="h-8 w-8 rounded-lg bg-emerald-900 hover:bg-emerald-950 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>

                  <span className="text-base font-extrabold tabular-nums">
                    {qty} in order
                  </span>

                  <button
                    type="button"
                    onClick={() => onUpdateQty(page.product.id, qty + 1)}
                    className="h-8 w-8 rounded-lg bg-emerald-900 hover:bg-emerald-950 flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenCart}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 py-3 px-4 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
                >
                  <ShoppingCart className="h-4 w-4 text-[#0d3b20]" />
                  <span>Open Order Cart ({totalItems})</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onAdd(page.product)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0d3b20] hover:bg-[#082815] text-white py-3.5 px-5 text-sm font-bold transition-all cursor-pointer active:scale-98"
              >
                <Plus className="h-4 w-4" />
                <span>Add to Cart</span>
              </button>
            )}

            <a
              href={getWhatsAppLink(page.product)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 hover:border-stone-400 bg-white hover:bg-stone-50 text-slate-800 py-3 px-4 text-xs sm:text-sm font-bold transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-emerald-700" />
              <span>WhatsApp Enquiry</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
});

function ProductsContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const productParam = searchParams.get("product") || searchParams.get("id");

  const filteredProducts = useMemo(() => {
    return products.filter((p) => !categoryParam || p.category === categoryParam);
  }, [categoryParam]);

  const [searchQuery, setSearchQuery] = useState("");

  const sidebarProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredProducts;
    return filteredProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.compositionSummary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [filteredProducts, searchQuery]);

  const bookPages: BookPage[] = useMemo(() => {
    const list: BookPage[] = [];
    filteredProducts.forEach((product, productIndex) => {
      ([0, 1, 2] as const).forEach((kind) => {
        list.push({
          key: `${product.id}-${kind}`,
          product,
          productIndex,
          kind,
          flatIndex: productIndex * 3 + kind,
        });
      });
    });
    return list;
  }, [filteredProducts]);

  const initialIndex = useMemo(() => {
    if (productParam) {
      const idx = filteredProducts.findIndex(
        (p) =>
          p.slug.toLowerCase() === productParam.toLowerCase() ||
          String(p.id) === productParam
      );
      if (idx >= 0) return idx * 3;
    }
    return 0;
  }, [productParam, filteredProducts]);

  const [activeFlatIndex, setActiveFlatIndex] = useState<number>(initialIndex);
  const [turn, setTurn] = useState<TurnState | null>(null);
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isDesktopLayout, setIsDesktopLayout] = useState<boolean>(true);

  const catDropdownRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const topSheetRef = useRef<HTMLDivElement>(null);
  const curlLeafRef = useRef<HTMLDivElement>(null);
  const underShadowRef = useRef<HTMLDivElement>(null);
  const desktopListRef = useRef<HTMLDivElement>(null);
  const drawerSwipeRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
  } | null>(null);

  const turnRef = useRef<TurnState | null>(null);
  const activeIndexRef = useRef<number>(initialIndex);
  const progressRef = useRef<number>(0);
  const animRafRef = useRef<number | null>(null);
  const isAnimatingRef = useRef<boolean>(false);
  const wheelCooldownRef = useRef<number>(0);
  const suppressClickUntilRef = useRef<number>(0);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    lockedAxis: "x" | "y" | null;
    dir: 1 | -1 | null;
  } | null>(null);

  turnRef.current = turn;
  activeIndexRef.current = activeFlatIndex;

  const selectedProductId =
    bookPages[activeFlatIndex]?.product.id ?? filteredProducts[0]?.id ?? products[0].id;

  useEffect(() => {
    const updateViewportMode = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
      const desktop = w >= 1024 && h > 560 && !isCoarsePointer;
      setIsDesktopLayout(desktop);
      if (desktop) {
        setIsMobileDrawerOpen(false);
      }
    };
    updateViewportMode();
    window.addEventListener("resize", updateViewportMode);
    const mq = window.matchMedia("(pointer: coarse)");
    mq.addEventListener?.("change", updateViewportMode);
    return () => {
      window.removeEventListener("resize", updateViewportMode);
      mq.removeEventListener?.("change", updateViewportMode);
    };
  }, []);

  useEffect(() => {
    if (!isDesktopLayout || !isDesktopSidebarOpen || !desktopListRef.current) return;
    const activeEl = desktopListRef.current.querySelector<HTMLElement>(
      `[data-product-id="${selectedProductId}"]`
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [selectedProductId, isDesktopLayout, isDesktopSidebarOpen]);

  const cancelAnimRaf = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    isAnimatingRef.current = false;
  }, []);

  /**
   * Imperatively paints the 60fps paper-curl fold geometry without React re-renders.
   * - Forward (dir === 1): top sheet (current page) peels right -> left; revealed page waits flat underneath.
   * - Backward (dir === -1): top sheet (previous page) uncurls left -> right back over the active page.
   */
  const paintCurl = useCallback((rawProgress: number, dir: 1 | -1) => {
    const p = Math.max(0, Math.min(1, rawProgress));
    progressRef.current = p;

    const foldPercent = dir === 1 ? (1 - p) * 100 : p * 100;
    const clipRightPercent = 100 - foldPercent;

    if (topSheetRef.current) {
      topSheetRef.current.style.clipPath = `inset(0 ${clipRightPercent.toFixed(3)}% 0 0)`;
    }

    if (curlLeafRef.current) {
      const bookWidth = bookRef.current?.clientWidth || 380;
      const maxCurlWidth = Math.min(72, Math.max(36, bookWidth * 0.14));
      const sinCurve = Math.sin(p * Math.PI);
      const curlWidth = Math.max(0, maxCurlWidth * sinCurve);
      const foldPx = (foldPercent / 100) * bookWidth;
      const leftPx = Math.max(-curlWidth, foldPx - curlWidth);

      curlLeafRef.current.style.width = `${curlWidth.toFixed(1)}px`;
      curlLeafRef.current.style.transform = `translate3d(${leftPx.toFixed(1)}px, 0, 0)`;
      curlLeafRef.current.style.opacity = sinCurve > 0.01 ? "1" : "0";
    }

    if (underShadowRef.current) {
      const shadeStrength = dir === 1 ? (1 - p) * 0.22 : (1 - p) * 0.2;
      underShadowRef.current.style.opacity = Math.max(0, shadeStrength).toFixed(3);
      underShadowRef.current.style.background = `linear-gradient(to right, rgba(15,23,42,0) ${Math.max(
        0,
        foldPercent - 2
      ).toFixed(1)}%, rgba(15,23,42,0.55) ${foldPercent.toFixed(
        1
      )}%, rgba(15,23,42,0.18) ${Math.min(100, foldPercent + 10).toFixed(
        1
      )}%, rgba(15,23,42,0) ${Math.min(100, foldPercent + 24).toFixed(1)}%)`;
    }
  }, []);

  // Ensure initial frame of any newly mounted TurnState is painted before browser frame commit
  useLayoutEffect(() => {
    if (turn) {
      paintCurl(progressRef.current, turn.dir);
    }
  }, [turn, paintCurl]);

  const animateTurnTo = useCallback(
    (
      targetProgress: number,
      dir: 1 | -1,
      baseIndex: number,
      completeTurn: boolean,
      durationMs = 310
    ) => {
      cancelAnimRaf();
      isAnimatingRef.current = true;

      const startProgress = progressRef.current;
      const delta = targetProgress - startProgress;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        // Smooth quintic ease-out
        const eased = 1 - Math.pow(1 - t, 3);
        const current = startProgress + delta * eased;
        paintCurl(current, dir);

        if (t < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
          isAnimatingRef.current = false;
          progressRef.current = 0;
          if (completeTurn) {
            const nextIdx = Math.max(
              0,
              Math.min(bookPages.length - 1, baseIndex + dir)
            );
            activeIndexRef.current = nextIdx;
            setActiveFlatIndex(nextIdx);
          }
          turnRef.current = null;
          setTurn(null);
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [bookPages.length, cancelAnimRaf, paintCurl]
  );

  const triggerStepFlip = useCallback(
    (dir: 1 | -1) => {
      if (isAnimatingRef.current || turnRef.current) return;
      const baseIndex = activeIndexRef.current;
      const nextIdx = baseIndex + dir;
      if (nextIdx < 0 || nextIdx >= bookPages.length) return;

      progressRef.current = 0;
      const nextTurn: TurnState = { baseIndex, dir };
      turnRef.current = nextTurn;
      setTurn(nextTurn);
      animateTurnTo(1, dir, baseIndex, true, 330);
    },
    [bookPages.length, animateTurnTo]
  );

  const handleSelectProduct = useCallback(
    (id: number) => {
      cancelAnimRaf();
      progressRef.current = 0;
      turnRef.current = null;
      setTurn(null);
      const idx = filteredProducts.findIndex((p) => p.id === id);
      if (idx >= 0) {
        const flat = idx * 3;
        activeIndexRef.current = flat;
        setActiveFlatIndex(flat);
      }
      setIsMobileDrawerOpen(false);
    },
    [filteredProducts, cancelAnimRaf]
  );

  const openFormulationsList = useCallback(() => {
    if (!isDesktopLayout) {
      setIsMobileDrawerOpen(true);
    } else {
      setIsDesktopSidebarOpen(true);
    }
  }, [isDesktopLayout]);

  useEffect(() => {
    return () => cancelAnimRaf();
  }, [cancelAnimRaf]);

  // Keyboard Left/Right page turning
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isMobileDrawerOpen) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        triggerStepFlip(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        triggerStepFlip(-1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileDrawerOpen, triggerStepFlip]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const desktop = w >= 1024 && h > 560 && !isCoarsePointer;
    if (!desktop && !productParam) {
      setIsMobileDrawerOpen(true);
    }
  }, [productParam]);

  useEffect(() => {
    cancelAnimRaf();
    progressRef.current = 0;
    turnRef.current = null;
    setTurn(null);

    if (productParam) {
      const idx = filteredProducts.findIndex(
        (p) =>
          p.slug.toLowerCase() === productParam.toLowerCase() ||
          String(p.id) === productParam
      );
      if (idx >= 0) {
        const flat = idx * 3;
        activeIndexRef.current = flat;
        setActiveFlatIndex(flat);
        setIsMobileDrawerOpen(false);
        return;
      }
    }
    activeIndexRef.current = 0;
    setActiveFlatIndex(0);
  }, [categoryParam, productParam, filteredProducts, cancelAnimRaf]);

  useEffect(() => {
    if (activeFlatIndex >= bookPages.length && bookPages.length > 0) {
      activeIndexRef.current = 0;
      setActiveFlatIndex(0);
    }
  }, [activeFlatIndex, bookPages.length]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        catDropdownRef.current &&
        !catDropdownRef.current.contains(e.target as Node)
      ) {
        setIsCatDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const beginGesture = useCallback(
    (pointerId: number, clientX: number, clientY: number, target: HTMLElement) => {
      if (isAnimatingRef.current) return;
      if (target.closest("input, textarea")) return;

      dragRef.current = {
        active: true,
        pointerId,
        startX: clientX,
        startY: clientY,
        startTime: Date.now(),
        lockedAxis: null,
        dir: null,
      };
    },
    []
  );

  const moveGesture = useCallback(
    (
      pointerId: number,
      clientX: number,
      clientY: number,
      onHorizontalLock?: () => void
    ): boolean => {
      const drag = dragRef.current;
      if (!drag || !drag.active || drag.pointerId !== pointerId) return false;

      const dx = clientX - drag.startX;
      const dy = clientY - drag.startY;

      if (!drag.lockedAxis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return false;
        if (Math.abs(dy) > Math.abs(dx) * 1.15) {
          drag.lockedAxis = "y";
          drag.active = false;
          return false;
        }
        if (!isDesktopLayout && isMobileDrawerOpen) {
          setIsMobileDrawerOpen(false);
        }
        drag.lockedAxis = "x";
        suppressClickUntilRef.current = Date.now() + 350;
        onHorizontalLock?.();

        const dir: 1 | -1 = dx < 0 ? 1 : -1;
        const baseIndex = activeIndexRef.current;
        const nextIdx = baseIndex + dir;
        if (nextIdx < 0 || nextIdx >= bookPages.length) {
          drag.dir = null;
          return true;
        }
        drag.dir = dir;

        const width = bookRef.current?.clientWidth || 380;
        const travel = Math.min(width * 0.65, 380);
        const p = Math.max(0, Math.min(1, (dir === 1 ? -dx : dx) / travel));
        progressRef.current = p;

        const nextTurn: TurnState = { baseIndex, dir };
        turnRef.current = nextTurn;
        setTurn(nextTurn);
        return true;
      }

      if (drag.lockedAxis !== "x" || drag.dir === null) return drag.lockedAxis === "x";

      onHorizontalLock?.();
      const width = bookRef.current?.clientWidth || 380;
      const travel = Math.min(width * 0.65, 380);
      const directionalDx = drag.dir === 1 ? -dx : dx;
      const progress = Math.max(0, Math.min(1, directionalDx / travel));
      paintCurl(progress, drag.dir);
      return true;
    },
    [bookPages.length, isDesktopLayout, isMobileDrawerOpen, paintCurl]
  );

  const endGesture = useCallback(
    (pointerId: number, clientX: number, clientY: number, cancelled = false) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== pointerId) return;
      dragRef.current = null;

      const dx = clientX - drag.startX;
      const dy = clientY - drag.startY;
      const elapsed = Math.max(1, Date.now() - drag.startTime);

      if (Math.abs(dx) >= 12 || Math.abs(dy) >= 12 || drag.lockedAxis !== null) {
        suppressClickUntilRef.current = Date.now() + 350;
      }

      const activeTurn = turnRef.current;
      if (drag.lockedAxis === "x" && activeTurn) {
        const progress = progressRef.current;
        const directionalDx = activeTurn.dir === 1 ? -dx : dx;
        const velocity = Math.max(0, directionalDx) / elapsed;
        const shouldTurn =
          !cancelled && (progress > 0.16 || velocity > 0.25);

        animateTurnTo(
          shouldTurn ? 1 : 0,
          activeTurn.dir,
          activeTurn.baseIndex,
          shouldTurn,
          260
        );
      }
    },
    [animateTurnTo]
  );

  const handleMainClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    if (Date.now() < suppressClickUntilRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickUntilRef.current = 0;
    }
  };

  const handleMainClick = (e: React.MouseEvent<HTMLElement>) => {
    if (isAnimatingRef.current || turnRef.current) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, textarea")) return;
    openFormulationsList();
  };

  // Native non-passive touch listeners so mobile browsers never hijack horizontal curls
  useEffect(() => {
    const el = bookRef.current;
    if (!el) return;

    let activeTouchId: number | null = null;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      activeTouchId = t.identifier;
      beginGesture(t.identifier, t.clientX, t.clientY, e.target as HTMLElement);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (activeTouchId === null) return;
      const t = Array.from(e.touches).find((item) => item.identifier === activeTouchId);
      if (!t) return;
      const lockedX = moveGesture(t.identifier, t.clientX, t.clientY, () => {
        if (e.cancelable) e.preventDefault();
      });
      if (lockedX && e.cancelable) {
        e.preventDefault();
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (activeTouchId === null) return;
      const t = Array.from(e.changedTouches).find((item) => item.identifier === activeTouchId);
      if (!t) return;
      activeTouchId = null;
      endGesture(t.identifier, t.clientX, t.clientY, e.type === "touchcancel");
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [beginGesture, moveGesture, endGesture]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    beginGesture(e.pointerId, e.clientX, e.clientY, e.target as HTMLElement);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    moveGesture(e.pointerId, e.clientX, e.clientY, () => {
      try {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if pointer capture is unsupported
      }
    });
  };

  const finishDrag = (
    e: React.PointerEvent<HTMLElement>,
    cancelled = false
  ) => {
    if (e.pointerType === "touch") return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    endGesture(e.pointerId, e.clientX, e.clientY, cancelled);
  };

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (isMobileDrawerOpen || isAnimatingRef.current || turnRef.current) return;
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);

    let dir: 1 | -1 | null = null;
    if (absX > absY && absX > 22) {
      dir = e.deltaX > 0 ? 1 : -1;
    } else if (isDesktopLayout && absY > absX && absY > 28) {
      const scroller = (e.target as HTMLElement)?.closest(".overflow-y-auto");
      const hasOverflow = scroller ? scroller.scrollHeight > scroller.clientHeight + 4 : false;
      if (!hasOverflow) {
        dir = e.deltaY > 0 ? 1 : -1;
      }
    }

    if (dir !== null) {
      const now = Date.now();
      if (now - wheelCooldownRef.current < 380) return;
      wheelCooldownRef.current = now;
      triggerStepFlip(dir);
    }
  };

  const {
    addToCart,
    updateQuantity,
    getItemQuantity,
    removeFromCart,
    totalItems,
    openCart,
  } = useCart();

  const activePage = bookPages[activeFlatIndex] || bookPages[0];
  const currentTurn = turn;
  const underPage =
    currentTurn && bookPages[currentTurn.baseIndex + currentTurn.dir]
      ? bookPages[currentTurn.baseIndex + currentTurn.dir]
      : null;
  const turnBasePage =
    currentTurn && bookPages[currentTurn.baseIndex]
      ? bookPages[currentTurn.baseIndex]
      : activePage;

  // Underneath stationary sheet (`z-10`) vs peeling/uncurling sheet above (`z-20`)
  const bottomPage = currentTurn
    ? currentTurn.dir === 1
      ? underPage
      : turnBasePage
    : activePage;
  const topPage = currentTurn
    ? currentTurn.dir === 1
      ? turnBasePage
      : underPage
    : null;

  return (
    <div className="fixed inset-0 h-dvh flex flex-col bg-[#fffefb] overflow-hidden select-none">
      <div className="shrink-0 z-40 border-b border-stone-200/90 bg-white">
        <Header />
      </div>

      <div className="flex-1 min-h-0 flex flex-row w-full mx-auto bg-[#fffefb] overflow-hidden relative">
        {/* ========================================================================= */}
        {/* DESKTOP LEFT-CORNER FORMULATIONS SIDEBAR                                  */}
        {/* ========================================================================= */}
        {isDesktopLayout && isDesktopSidebarOpen && (
          <aside className="flex w-[275px] shrink-0 border-r border-stone-200 flex-col h-full min-h-0 bg-[#faf9f6] overflow-hidden z-30">
            <div className="p-3 border-b border-stone-200 bg-white shrink-0 space-y-2">
              <div className="relative" ref={catDropdownRef}>
                <div className="flex items-center justify-between mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <span>Therapeutic Division</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-normal">
                      {sidebarProducts.length} items
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsDesktopSidebarOpen(false)}
                      className="text-slate-400 hover:text-slate-700 p-0.5 rounded hover:bg-slate-100 cursor-pointer"
                      aria-label="Collapse formulations sidebar"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCatDropdownOpen(!isCatDropdownOpen)}
                  className="w-full flex items-center justify-between gap-1.5 rounded-lg bg-stone-50 hover:bg-stone-100 border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  <span className="truncate">
                    {categoryParam || "All Formulations"}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
                      isCatDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isCatDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-lg bg-white border border-stone-200 shadow-lg p-1 space-y-0.5 max-h-64 overflow-y-auto">
                    <Link
                      href="/products"
                      onClick={() => setIsCatDropdownOpen(false)}
                      className={`w-full flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                        !categoryParam
                          ? "bg-stone-100 font-bold text-slate-900"
                          : "text-slate-600 hover:bg-stone-50 hover:text-slate-900"
                      }`}
                    >
                      <span>All Formulations</span>
                      <span className="text-[11px] text-slate-400">{products.length}</span>
                    </Link>

                    {categories.map((cat) => {
                      const isSelected = categoryParam === cat.name;
                      return (
                        <Link
                          key={cat.name}
                          href={`/products?category=${encodeURIComponent(cat.name)}`}
                          onClick={() => setIsCatDropdownOpen(false)}
                          className={`w-full flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                            isSelected
                              ? "bg-stone-100 font-bold text-slate-900"
                              : "text-slate-600 hover:bg-stone-50 hover:text-slate-900"
                          }`}
                        >
                          <span className="truncate">{cat.name}</span>
                          <span className="text-[11px] text-slate-400">{cat.count}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search formulations..."
                  className="w-full pl-8 pr-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs placeholder:text-slate-400 focus:outline-none focus:border-stone-400 focus:bg-white text-slate-900"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <div
              ref={desktopListRef}
              className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2 space-y-1 select-auto"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {sidebarProducts.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No matching formulations found.
                </div>
              ) : (
                sidebarProducts.map((product) => {
                  const isSelected = selectedProductId === product.id;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      data-product-id={product.id}
                      onClick={() => handleSelectProduct(product.id)}
                      className={`w-full text-left rounded-lg transition-colors cursor-pointer flex items-center gap-2.5 p-2 relative ${
                        isSelected
                          ? "bg-emerald-50/80 border border-emerald-200/90 shadow-xs text-slate-950"
                          : "bg-transparent hover:bg-white/80 border border-transparent text-slate-600"
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute left-0 inset-y-1.5 w-1 rounded-r-full bg-[#0d3b20]" />
                      )}

                      <div className="relative h-14 w-14 shrink-0 rounded-lg bg-white border border-stone-200/90 p-1 flex items-center justify-center overflow-hidden shadow-2xs">
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={56}
                          height={56}
                          unoptimized
                          loading="eager"
                          draggable={false}
                          className="w-full h-full object-contain pointer-events-none"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-semibold text-xs text-slate-900 truncate">
                            {product.name}
                          </span>
                          <span className="text-[9px] font-medium text-slate-500 bg-stone-100 rounded px-1 py-0.2 shrink-0">
                            {product.dosageForm}
                          </span>
                        </div>

                        <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5 leading-tight">
                          {product.compositionSummary}
                        </p>

                        <div className="mt-0.5 flex items-center gap-1.5 text-[9px] text-slate-400">
                          <span
                            className={
                              product.prescriptionType === "Rx"
                                ? "text-red-600 font-semibold"
                                : "text-slate-600"
                            }
                          >
                            {product.prescriptionType}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}

              <div className="h-12" />
            </div>
          </aside>
        )}

        {/* ========================================================================= */}
        {/* MOBILE & TABLET SLIDE-OVER LIST DRAWER (All orientations / modes)         */}
        {/* Dismisses immediately on swipe; appears when tapping screen               */}
        {/* ========================================================================= */}
        {!isDesktopLayout && isMobileDrawerOpen && (
          <div
            className="fixed inset-0 z-50 flex"
            style={{ touchAction: "pan-y" }}
            onTouchStart={(e) => {
              if (e.touches.length !== 1) return;
              const target = e.target as HTMLElement;
              if (target.closest("[data-no-swipe-dismiss], input, textarea")) return;
              const t = e.touches[0];
              drawerSwipeRef.current = {
                pointerId: t.identifier,
                startX: t.clientX,
                startY: t.clientY,
              };
            }}
            onTouchMove={(e) => {
              const s = drawerSwipeRef.current;
              if (!s) return;
              const t = Array.from(e.touches).find((item) => item.identifier === s.pointerId);
              if (!t) return;
              const dx = t.clientX - s.startX;
              const dy = t.clientY - s.startY;
              if (Math.abs(dx) > 18 && Math.abs(dx) > Math.abs(dy) * 1.05) {
                drawerSwipeRef.current = null;
                suppressClickUntilRef.current = Date.now() + 350;
                setIsMobileDrawerOpen(false);
              }
            }}
            onTouchEnd={() => {
              drawerSwipeRef.current = null;
            }}
            onTouchCancel={() => {
              drawerSwipeRef.current = null;
            }}
            onPointerDown={(e) => {
              if (e.pointerType === "touch") return;
              const target = e.target as HTMLElement;
              if (target.closest("[data-no-swipe-dismiss], input, textarea")) return;
              drawerSwipeRef.current = {
                pointerId: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
              };
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "touch") return;
              const s = drawerSwipeRef.current;
              if (!s || s.pointerId !== e.pointerId) return;
              const dx = e.clientX - s.startX;
              const dy = e.clientY - s.startY;
              if (Math.abs(dx) > 18 && Math.abs(dx) > Math.abs(dy) * 1.05) {
                drawerSwipeRef.current = null;
                suppressClickUntilRef.current = Date.now() + 350;
                setIsMobileDrawerOpen(false);
              }
            }}
            onPointerUp={(e) => {
              if (e.pointerType === "touch") return;
              drawerSwipeRef.current = null;
            }}
            onPointerCancel={(e) => {
              if (e.pointerType === "touch") return;
              drawerSwipeRef.current = null;
            }}
          >
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setIsMobileDrawerOpen(false)}
            />

            <div className="relative w-[84%] max-w-[330px] bg-white border-r border-stone-200 shadow-2xl flex flex-col h-full z-10">
              <div className="p-3.5 border-b border-stone-200 flex items-center justify-between bg-[#faf9f6]">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Formulations
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {sidebarProducts.length} available
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="h-8 w-8 rounded-lg border border-stone-200 flex items-center justify-center text-slate-500 hover:bg-stone-100 cursor-pointer"
                  aria-label="Close formulations sidebar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-3 border-b border-stone-100 space-y-2 bg-white">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search medicines or composition..."
                    className="w-full pl-8 pr-8 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs placeholder:text-slate-400 text-slate-900 focus:outline-none focus:border-stone-400 focus:bg-white"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div
                  data-no-swipe-dismiss
                  className="flex gap-1 overflow-x-auto pb-1 text-[10px] font-semibold [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                >
                  <Link
                    href="/products"
                    className={`px-2.5 py-1 rounded-md shrink-0 border transition-colors ${
                      !categoryParam
                        ? "bg-[#0d3b20] text-white border-[#0d3b20]"
                        : "bg-stone-50 text-slate-600 border-stone-200"
                    }`}
                  >
                    All ({products.length})
                  </Link>
                  {categories.map((c) => (
                    <Link
                      key={c.name}
                      href={`/products?category=${encodeURIComponent(c.name)}`}
                      className={`px-2.5 py-1 rounded-md shrink-0 border transition-colors ${
                        categoryParam === c.name
                          ? "bg-[#0d3b20] text-white border-[#0d3b20]"
                          : "bg-stone-50 text-slate-600 border-stone-200"
                      }`}
                    >
                      {c.name} ({c.count})
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {sidebarProducts.map((p) => {
                  const isSelected = selectedProductId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectProduct(p.id)}
                      className={`w-full text-left rounded-lg p-2.5 flex items-center gap-3 transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-emerald-50/80 border border-emerald-200/90 text-slate-950 font-semibold"
                          : "hover:bg-stone-50 border border-transparent text-slate-700"
                      }`}
                    >
                      <div className="relative h-14 w-14 shrink-0 rounded-lg bg-white border border-stone-200/90 p-1 flex items-center justify-center overflow-hidden shadow-2xs">
                        <Image
                          src={p.image}
                          alt={p.name}
                          width={56}
                          height={56}
                          unoptimized
                          loading="eager"
                          draggable={false}
                          className="w-full h-full object-contain pointer-events-none"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {p.name}
                          </span>
                          <span className="text-[9px] font-medium text-slate-500 bg-stone-100 rounded px-1.5 py-0.5 shrink-0">
                            {p.dosageForm}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-1">
                          {p.compositionSummary}
                        </p>
                      </div>
                    </button>
                  );
                })}
                <div className="h-12" />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* FULL-BLEED 60FPS BOOK PAGE-CURL VIEWPORT (Zero margins, zero counter)     */}
        {/* ========================================================================= */}
        <main
          ref={bookRef}
          onClickCapture={handleMainClickCapture}
          onClick={handleMainClick}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onWheel={handleWheel}
          style={{ touchAction: "pan-y", overscrollBehaviorY: "contain" }}
          className="flex-1 min-h-0 h-full w-full relative bg-[#fffefb] overflow-hidden cursor-pointer"
        >
          {/* Left Spine Subtle Book Crease Shadow */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-4 z-30"
            style={{
              background:
                "linear-gradient(to right, rgba(15,23,42,0.06), transparent)",
            }}
          />

          {/* Stacked Keyed Book Pages (same DOM instance preserved across turn transitions) */}
          {[bottomPage, topPage]
            .filter((p): p is BookPage => p !== null)
            .map((page, layerIdx, arr) => {
              const isTop = currentTurn !== null && layerIdx === arr.length - 1;
              return (
                <div
                  key={page.key}
                  ref={isTop ? topSheetRef : undefined}
                  style={
                    isTop
                      ? { zIndex: 20 }
                      : { zIndex: 10, clipPath: "none", transform: "none" }
                  }
                  className={`absolute inset-0 w-full h-full overflow-hidden bg-[#fffefb] ${
                    isTop ? "will-change-[clip-path,transform]" : ""
                  }`}
                >
                  <BookPageSurface
                    page={page}
                    qty={getItemQuantity(page.product.id)}
                    totalItems={totalItems}
                    onAdd={addToCart}
                    onUpdateQty={updateQuantity}
                    onRemove={removeFromCart}
                    onOpenCart={openCart}
                  />

                  {!isTop && currentTurn && (
                    <div
                      ref={underShadowRef}
                      className="pointer-events-none absolute inset-0 z-20 will-change-[opacity]"
                    />
                  )}
                </div>
              );
            })}

          {/* Desktop Left-Corner List Reopen Button (when sidebar collapsed) */}
          {isDesktopLayout && !isDesktopSidebarOpen && (
            <button
              type="button"
              onClick={() => setIsDesktopSidebarOpen(true)}
              className="absolute top-3 left-3 z-40 inline-flex items-center gap-1.5 rounded-lg bg-white/95 hover:bg-white border border-stone-200/90 shadow-sm px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 transition-colors cursor-pointer"
            >
              <span>Formulations ({sidebarProducts.length})</span>
            </button>
          )}

          {/* Cylindrical Rolled Paper Curl Strip tracking the active turn fold edge */}
          {currentTurn && (
            <div
              ref={curlLeafRef}
              className="pointer-events-none absolute inset-y-0 left-0 z-30 will-change-transform"
              style={{
                width: "0px",
                opacity: 0,
                background:
                  "linear-gradient(90deg, #e9e3d7 0%, #fffefb 34%, #f4efe4 68%, #d6cfc0 100%)",
                boxShadow:
                  "10px 0 26px rgba(15,23,42,0.24), -2px 0 8px rgba(15,23,42,0.09)",
                borderLeft: "1px solid rgba(120,113,108,0.18)",
              }}
            />
          )}

          {/* Desktop-Only Left & Right Page-Turn Arrows */}
          {isDesktopLayout && activeFlatIndex > 0 && (
            <button
              type="button"
              onClick={() => triggerStepFlip(-1)}
              aria-label="Previous page"
              className="hidden lg:flex absolute left-2.5 top-1/2 -translate-y-1/2 z-40 h-9 w-9 rounded-full bg-white/95 hover:bg-white border border-stone-200/90 shadow-md items-center justify-center text-slate-700 hover:text-[#0d3b20] transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}

          {isDesktopLayout && activeFlatIndex < bookPages.length - 1 && (
            <button
              type="button"
              onClick={() => triggerStepFlip(1)}
              aria-label="Next page"
              className="hidden lg:flex absolute right-2.5 top-1/2 -translate-y-1/2 z-40 h-9 w-9 rounded-full bg-white/95 hover:bg-white border border-stone-200/90 shadow-md items-center justify-center text-slate-700 hover:text-[#0d3b20] transition-all cursor-pointer active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}

          {/* Subtle folded paper corner cue at bottom-right when more pages follow */}
          {activeFlatIndex < bookPages.length - 1 && !currentTurn && (
            <div
              className="pointer-events-none absolute bottom-0 right-0 z-30 w-8 h-8 sm:w-10 sm:h-10"
              style={{
                background:
                  "linear-gradient(315deg, #e5e2da 0%, #f5f3ed 46%, rgba(255,254,251,0) 50%)",
                boxShadow: "-2px -2px 6px rgba(15,23,42,0.08)",
                borderTopLeftRadius: "6px",
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-500 font-medium">
          Loading catalogue...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
