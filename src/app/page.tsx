"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [stage, setStage] = useState<"initial" | "logo" | "text" | "dissolve">("initial");
  const hasNavigated = useRef(false);

  const navigateToCategories = () => {
    if (hasNavigated.current) return;
    hasNavigated.current = true;
    setStage("dissolve");
    setTimeout(() => {
      router.push("/categories");
    }, 400);
  };

  useEffect(() => {
    // Preload categories route immediately in parallel
    router.prefetch("/categories");

    // Reduced motion: skip animation if user prefers reduced motion
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      router.push("/categories");
      return;
    }

    // Choreographed, comfortable 2.8s brand sequence:
    // 0–350ms: Deep emerald canvas emerges
    // 350ms: Briven logo card glides in and scales smoothly into full view
    const t1 = setTimeout(() => {
      setStage("logo");
    }, 350);

    // 1100ms: Brand typography, tagline, and WHO-GMP credentials fade in
    const t2 = setTimeout(() => {
      setStage("text");
    }, 1100);

    // 2800ms: Smooth seamless dissolve into categories
    const t3 = setTimeout(() => {
      navigateToCategories();
    }, 2800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [router]);

  return (
    <div
      onClick={navigateToCategories}
      className={`fixed inset-0 w-screen h-screen h-[100dvh] overflow-hidden bg-gradient-to-b from-[#05170e] via-[#092a1a] to-[#04120a] flex flex-col items-center justify-center p-6 sm:p-10 select-none cursor-pointer z-50 transition-all duration-400 ease-out ${
        stage === "dissolve"
          ? "opacity-0 scale-102 pointer-events-none"
          : "opacity-100 scale-100"
      }`}
    >
      {/* Ambient lighting & subtle luxury depth */}
      <div className="absolute inset-0 bg-radial from-emerald-500/15 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30 pointer-events-none" />

      {/* Central Brand Identity Pod */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-xl my-auto">
        
        {/* Crisp White Logo Card (Enlarged, seamless single background) */}
        <div
          className={`relative transition-all duration-700 ease-out ${
            stage === "initial"
              ? "opacity-0 translate-y-5 scale-95"
              : "opacity-100 translate-y-0 scale-100"
          }`}
        >
          <div className="relative rounded-3xl sm:rounded-4xl bg-white px-8 py-6 sm:px-14 sm:py-10 shadow-2xl border border-white/40 flex items-center justify-center">
            <Image
              src="/images/briven-logo.png"
              alt="Briven Pharmaceutical"
              width={370}
              height={355}
              priority
              unoptimized
              className="h-36 sm:h-48 md:h-56 w-auto object-contain"
            />
          </div>
        </div>

        {/* Brand Statement & Institutional Credentials */}
        <div
          className={`mt-7 sm:mt-9 space-y-2 transition-all duration-700 ease-out ${
            stage === "text" || stage === "dissolve"
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
          }`}
        >
          <div className="text-xs sm:text-sm font-extrabold tracking-[0.25em] uppercase text-emerald-400">
            Briven Pharmaceutical
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white leading-tight">
            Caring for Life · Delivering Trust
          </h1>

          <p className="text-xs sm:text-sm text-emerald-100/80 font-medium pt-0.5">
            Institutional Hospital & Healthcare Formulations Supply
          </p>
        </div>
      </div>
    </div>
  );
}
