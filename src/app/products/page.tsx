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
  if (page.kind === 0) {
    return (
      <div className="w-full h-full overflow-y-auto grid grid-cols-1 landscape:grid-cols-2 md:grid-cols-2 landscape:divide-x md:divide-x divide-stone-200/75 bg-[#fffefb]">
        {/* Left Page: Product Packaging */}
        <div className="flex items-center justify-center p-6 sm:p-10 landscape:p-4 bg-[#faf8f4]">
          <div className="w-full max-w-[360px] landscape:max-w-[260px] sm:landscape:max-w-[330px] bg-[#f6f6f6] border border-stone-200/70 rounded-2xl p-4 sm:p-6 flex items-center justify-center h-64 sm:h-80 landscape:h-52 sm:landscape:h-64 md:h-88 overflow-hidden">
            <div className="relative w-full h-full flex items-center justify-center">
              <Image
                src={page.product.image}
                alt={page.product.name}
                fill
                unoptimized
                priority
                draggable={false}
                className="object-contain select-none scale-115 sm:scale-120 pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* Right Page: Product Name & Composition */}
        <div className="flex flex-col justify-center p-6 sm:p-12 lg:pr-16 landscape:p-6 text-center landscape:text-left md:text-left">
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center justify-center landscape:justify-start md:justify-start gap-2">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] text-emerald-900">
                {page.product.category}
              </span>
              <span className="text-stone-300">·</span>
              <span
                className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${
                  page.product.prescriptionType === "Rx"
                    ? "text-red-700"
                    : "text-emerald-800"
                }`}
              >
                {page.product.prescriptionType}
              </span>
            </div>

            <div className="h-px w-12 bg-emerald-800/30 mx-auto landscape:mx-0 md:mx-0" />

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl landscape:text-2xl sm:landscape:text-3xl font-extrabold tracking-tight text-slate-950 leading-tight">
              {page.product.name}
            </h1>

            <p className="text-base sm:text-lg landscape:text-sm font-semibold text-emerald-950 leading-snug">
              {page.product.compositionSummary}
            </p>

            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {page.product.dosageForm} Formulation
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (page.kind === 1) {
    return (
      <div className="w-full h-full overflow-y-auto grid grid-cols-1 landscape:grid-cols-2 md:grid-cols-2 landscape:divide-x md:divide-x divide-stone-200/75 bg-[#fffefb] select-auto">
        {/* Left Page: Identity & Clinical Overview */}
        <div className="p-6 sm:p-10 lg:py-12 lg:pl-16 lg:pr-10 landscape:p-5 flex flex-col justify-center space-y-4 sm:space-y-5">
          <div className="pb-3 border-b border-stone-200/80 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-2xl sm:text-3xl landscape:text-xl font-extrabold text-slate-950">
                {page.product.name}
              </h2>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                  page.product.prescriptionType === "Rx"
                    ? "bg-red-50 text-red-700"
                    : "bg-emerald-50 text-emerald-800"
                }`}
              >
                {page.product.prescriptionType}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-emerald-900">
              {page.product.composition}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400 block">
              Therapeutic Focus
            </span>
            <p className="text-sm sm:text-base font-bold text-slate-900">
              {page.product.therapeuticUse.focus}
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
              {page.product.therapeuticUse.primaryCondition}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400 block">
              Clinical Overview
            </span>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {page.product.shortDescription}
            </p>
          </div>
        </div>

        {/* Right Page: Indications & How It Works */}
        <div className="p-6 sm:p-10 lg:py-12 lg:pl-10 lg:pr-16 landscape:p-5 flex flex-col justify-center space-y-5 bg-[#faf9f6]/70">
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400 block">
              Indications
            </span>
            <div className="flex flex-wrap gap-2">
              {page.product.uses.map((use, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center text-xs sm:text-sm font-medium text-slate-800 bg-white border border-stone-200/90 rounded-lg px-3 py-1.5"
                >
                  {use}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-stone-200/70">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400 block">
              How It Works
            </span>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {page.product.therapeuticUse.clinicalSummary}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto grid grid-cols-1 landscape:grid-cols-2 md:grid-cols-2 landscape:divide-x md:divide-x divide-stone-200/75 bg-[#fffefb]">
      {/* Left Page: Product Summary */}
      <div className="p-6 sm:p-10 lg:p-12 landscape:p-5 flex flex-col items-center justify-center text-center space-y-4 bg-[#faf8f4]">
        <div className="relative h-36 w-36 sm:h-48 sm:w-48 landscape:h-28 landscape:w-28 rounded-2xl bg-[#f6f6f6] border border-stone-200/80 p-3 flex items-center justify-center overflow-hidden">
          <Image
            src={page.product.image}
            alt={page.product.name}
            fill
            unoptimized
            priority
            draggable={false}
            className="object-contain p-2 select-none pointer-events-none"
          />
        </div>
        <div className="space-y-1 max-w-xs">
          <h2 className="font-display text-2xl sm:text-3xl landscape:text-xl font-extrabold text-slate-950">
            {page.product.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            {page.product.compositionSummary}
          </p>
        </div>
      </div>

      {/* Right Page: Order Controls */}
      <div className="p-6 sm:p-10 lg:p-12 landscape:p-5 flex flex-col justify-center">
        <div className="max-w-sm w-full mx-auto space-y-3.5">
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
