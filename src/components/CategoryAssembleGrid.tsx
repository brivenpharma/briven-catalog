"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

export interface CategoryTile {
  name: string;
  badge: string;
  count: number;
  productsPreview: string;
  images: string[];
  href: string;
  tag: string;
}

export const CATEGORY_TILES: CategoryTile[] = [
  {
    name: "Gastrointestinal",
    badge: "Acidity & Motility",
    count: 3,
    productsPreview: "Ecidom-D Fast • Brivrab-ISR • Ecidom-40",
    tag: "PPI + Dual-Release Prokinetics",
    images: [
      "/images/products/ecidom-40.png",
      "/images/products/ecidom-d-fast.png",
      "/images/products/brivrab-isr.png",
    ],
    href: "/products?category=Gastrointestinal",
  },
  {
    name: "Pain & Inflammation",
    badge: "Joint & Mobility",
    count: 2,
    productsPreview: "Naprovin-D • Etolap-400",
    tag: "Targeted Analgesics & COX-2 Selective",
    images: [
      "/images/products/naprovin-d.png",
      "/images/products/etolap-400.png",
    ],
    href: "/products?category=Pain%20%26%20Inflammation",
  },
  {
    name: "Antibiotics",
    badge: "Broad Spectrum",
    count: 1,
    productsPreview: "Brivacef-500 (Cefuroxime Axetil)",
    tag: "2nd Gen Cephalosporin Bactericidal",
    images: [
      "/images/products/brivacef-500.png",
    ],
    href: "/products?category=Antibiotics",
  },
  {
    name: "Neuropathic Care",
    badge: "Nerve Repair",
    count: 2,
    productsPreview: "Preganex-M • Pregacare-NT",
    tag: "Alpha-2-Delta Ligands & Myelinogenesis",
    images: [
      "/images/products/preganex-m.png",
      "/images/products/pregacare-nt.png",
    ],
    href: "/products?category=Neuropathic%20Care",
  },
  {
    name: "Nutritional Supplements",
    badge: "Vitality & Recovery",
    count: 2,
    productsPreview: "Be-Nutri (DHA Protein) • Brivamag-QC",
    tag: "Clinical Micronutrients & Mitochondrial ATP",
    images: [
      "/images/products/be-nutri.png",
      "/images/products/brivamag-qc.png",
    ],
    href: "/products?category=Nutritional%20Supplements",
  },
  {
    name: "All Formulations",
    badge: "Complete Range",
    count: 10,
    productsPreview: "10 Certified Hospital & Retail Formulations",
    tag: "WHO-GMP & DCGI Certified Portfolio",
    images: [
      "/images/products/naprovin-d.png",
      "/images/products/ecidom-d-fast.png",
      "/images/products/brivacef-500.png",
      "/images/products/be-nutri.png",
    ],
    href: "/products",
  },
];

function StackedCartons({ images, name }: { images: string[]; name: string }) {
  if (images.length === 1) {
    return (
      <div className="relative h-36 w-36 sm:h-44 sm:w-44 transition-transform duration-300 group-hover:scale-108 filter drop-shadow-md">
        <Image
          src={images[0]}
          alt={name}
          fill
          unoptimized
          className="object-contain"
        />
      </div>
    );
  }

  if (images.length === 2) {
    return (
      <div className="relative h-36 sm:h-44 w-60 sm:w-72 flex items-center justify-center">
        {/* Left Carton */}
        <div className="absolute left-4 sm:left-6 h-30 w-30 sm:h-38 sm:w-38 -rotate-6 transition-all duration-300 group-hover:-translate-x-3 group-hover:-rotate-8 filter drop-shadow-md z-10 opacity-90 group-hover:opacity-100">
          <Image
            src={images[0]}
            alt={`${name} formulation 1`}
            fill
            unoptimized
            className="object-contain"
          />
        </div>
        {/* Right Carton */}
        <div className="absolute right-4 sm:right-6 h-32 w-32 sm:h-40 sm:w-40 rotate-4 transition-all duration-300 group-hover:translate-x-3 group-hover:rotate-6 filter drop-shadow-lg z-20">
          <Image
            src={images[1]}
            alt={`${name} formulation 2`}
            fill
            unoptimized
            className="object-contain"
          />
        </div>
      </div>
    );
  }

  if (images.length === 3) {
    return (
      <div className="relative h-36 sm:h-44 w-64 sm:w-80 flex items-center justify-center">
        {/* Left Card */}
        <div className="absolute left-2 sm:left-4 h-28 w-28 sm:h-34 sm:w-34 -rotate-10 transition-all duration-300 group-hover:-translate-x-4 group-hover:-rotate-12 filter drop-shadow-md z-10 opacity-85 group-hover:opacity-100">
          <Image
            src={images[0]}
            alt={`${name} formulation 1`}
            fill
            unoptimized
            className="object-contain"
          />
        </div>
        {/* Center Card */}
        <div className="relative h-32 w-32 sm:h-38 sm:w-38 transition-transform duration-300 group-hover:scale-108 filter drop-shadow-xl z-30">
          <Image
            src={images[1]}
            alt={`${name} formulation 2`}
            fill
            unoptimized
            className="object-contain"
          />
        </div>
        {/* Right Card */}
        <div className="absolute right-2 sm:right-4 h-28 w-28 sm:h-34 sm:w-34 rotate-10 transition-all duration-300 group-hover:translate-x-4 group-hover:rotate-12 filter drop-shadow-md z-20 opacity-85 group-hover:opacity-100">
          <Image
            src={images[2]}
            alt={`${name} formulation 3`}
            fill
            unoptimized
            className="object-contain"
          />
        </div>
      </div>
    );
  }

  // 4 or more (All Formulations)
  return (
    <div className="relative h-36 sm:h-44 w-72 sm:w-88 flex items-center justify-center">
      <div className="absolute left-1 sm:left-2 h-26 w-26 sm:h-32 sm:w-32 -rotate-12 transition-all duration-300 group-hover:-translate-x-4 filter drop-shadow-md z-10 opacity-80 group-hover:opacity-100">
        <Image src={images[0]} alt="Formulation 1" fill unoptimized className="object-contain" />
      </div>
      <div className="absolute left-14 sm:left-18 h-28 w-28 sm:h-34 sm:w-34 -rotate-4 transition-all duration-300 group-hover:-translate-x-2 filter drop-shadow-lg z-20 opacity-90 group-hover:opacity-100">
        <Image src={images[1]} alt="Formulation 2" fill unoptimized className="object-contain" />
      </div>
      <div className="absolute right-14 sm:right-18 h-30 w-30 sm:h-36 sm:w-36 rotate-4 transition-all duration-300 group-hover:translate-x-2 filter drop-shadow-xl z-30">
        <Image src={images[2]} alt="Formulation 3" fill unoptimized className="object-contain" />
      </div>
      <div className="absolute right-1 sm:right-2 h-28 w-28 sm:h-34 sm:w-34 rotate-12 transition-all duration-300 group-hover:translate-x-4 filter drop-shadow-md z-20 opacity-85 group-hover:opacity-100">
        <Image src={images[3]} alt="Formulation 4" fill unoptimized className="object-contain" />
      </div>
    </div>
  );
}

export default function CategoryAssembleGrid() {
  const [assembled, setAssembled] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAssembled(true), 40);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative">
      <div
        className={`pointer-events-none fixed inset-0 z-50 bg-white transition-opacity duration-700 ease-out ${
          assembled ? "opacity-0 invisible" : "opacity-95"
        }`}
      />

      <style jsx global>{`
        @keyframes brivenAssembleCard {
          0% {
            opacity: 0;
            transform: translateY(28px) scale(0.94);
            filter: blur(4px);
          }
          65% {
            transform: translateY(-2px) scale(1.01);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0px);
          }
        }

        @keyframes brivenShimmerWave {
          0% {
            transform: translateX(-100%) rotate(25deg);
          }
          100% {
            transform: translateX(250%) rotate(25deg);
          }
        }

        @keyframes brivenHeaderDrop {
          0% {
            opacity: 0;
            transform: translateY(-16px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      {/* Header Section: Briven Corporate Identity */}
      <div
        className="text-center mb-6 sm:mb-9"
        style={{
          animation: "brivenHeaderDrop 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
          animationDelay: "80ms",
        }}
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-black text-emerald-900 border border-emerald-200/90 mb-2.5 shadow-2xs">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>WHO-GMP & DCGI Certified Formulations</span>
        </div>

        <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
          Therapeutic Divisions
        </h1>

        <p className="mt-2 text-xs sm:text-sm text-slate-600 font-medium max-w-xl mx-auto leading-relaxed">
          Select a therapeutic specialty below to explore product specifications, compositions, and trade details.
        </p>
      </div>

      {/* Cohesive Briven-Branded Card Grid with Stacked Standing Product Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 pb-8">
        {CATEGORY_TILES.map((tile, idx) => {
          const delayMs = 100 + idx * 70;

          return (
            <Link
              key={tile.name}
              href={tile.href}
              style={{
                animation: "brivenAssembleCard 0.6s cubic-bezier(0.16, 1, 0.3, 1) both",
                animationDelay: `${delayMs}ms`,
              }}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-slate-200/90 hover:border-emerald-600 bg-white hover:bg-gradient-to-b hover:from-white hover:to-[#f0f8f3] p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 group hover:-translate-y-2 hover:shadow-xl cursor-pointer min-h-[340px] sm:min-h-[380px] shadow-xs"
            >
              {/* Dynamic Emerald Glass Top Hairline */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 opacity-80 group-hover:opacity-100 transition-opacity" />

              {/* Shimmer sweep effect */}
              <div
                className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                style={{
                  transform: "translateX(-100%) rotate(25deg)",
                  animation: `brivenShimmerWave 1.4s ease-in-out ${delayMs + 350}ms 1`,
                }}
              />

              {/* Top Meta Row */}
              <div className="w-full flex items-center justify-between gap-2 relative z-10">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 shadow-2xs group-hover:bg-emerald-800 group-hover:text-white transition-colors">
                  {tile.badge}
                </span>

                <span className="text-[10px] font-black text-slate-600 bg-slate-100 group-hover:bg-white border border-slate-200 rounded-full px-2.5 py-0.5 shadow-2xs">
                  {tile.count} {tile.count === 1 ? "Product" : "Products"}
                </span>
              </div>

              {/* Center: Stacked Standing Product Cartons for this Category (Substantially enlarged) */}
              <div className="relative my-4 sm:my-5 h-40 sm:h-48 w-full flex items-center justify-center">
                {/* Soft Emerald Glow Pedestal */}
                <div
                  className="pointer-events-none absolute h-36 w-56 sm:h-44 sm:w-64 rounded-full transition-transform duration-300 group-hover:scale-120 opacity-70"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, rgba(16, 185, 129, 0.22) 0%, rgba(255, 255, 255, 0) 70%)",
                  }}
                />

                <StackedCartons images={tile.images} name={tile.name} />
              </div>

              {/* Bottom: Corporate Typography & Division Summary */}
              <div className="w-full relative z-10 text-left pt-2.5 border-t border-slate-100 group-hover:border-emerald-200/60 transition-colors">
                <div className="flex items-center justify-between gap-1">
                  <h2 className="font-display text-base sm:text-lg font-black text-slate-900 group-hover:text-emerald-950 transition-colors leading-tight">
                    {tile.name}
                  </h2>
                  <div className="flex items-center text-emerald-700 font-bold text-xs gap-0.5 shrink-0">
                    <span className="hidden sm:inline text-[11px] font-black uppercase tracking-wider">View</span>
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>

                <p className="mt-1 text-[11px] font-medium text-slate-500 line-clamp-1 leading-snug">
                  {tile.productsPreview}
                </p>

                <div className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 truncate">
                  {tile.tag}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
