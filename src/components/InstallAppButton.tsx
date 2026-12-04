"use client";

import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Download, Share, PlusSquare, X, CheckCircle2, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

// Keep prompt across Next.js client-side route transitions
let savedInstallPrompt: BeforeInstallPromptEvent | null = null;

export default function InstallAppButton({
  variant = "header",
  onAction,
}: {
  variant?: "header" | "menu";
  onAction?: () => void;
}) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(savedInstallPrompt);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(true);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Never show install prompt inside the native Capacitor APK
    if (Capacitor.isNativePlatform()) {
      setIsStandalone(true);
      return;
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent;
    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIsIos(iosDevice);

    if (savedInstallPrompt) {
      setDeferredPrompt(savedInstallPrompt);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const installEvent = e as BeforeInstallPromptEvent;
      savedInstallPrompt = installEvent;
      setDeferredPrompt(installEvent);
    };

    const handleAppInstalled = () => {
      savedInstallPrompt = null;
      setDeferredPrompt(null);
      setIsStandalone(true);
      setShowIosGuide(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (isStandalone) return null;
  if (!deferredPrompt && !isIos) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        savedInstallPrompt = null;
        setDeferredPrompt(null);
        setIsStandalone(true);
      }
      onAction?.();
      return;
    }

    if (isIos) {
      setShowIosGuide(true);
    }
  };

  return (
    <>
      {variant === "menu" ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 py-2.5 text-xs font-bold text-emerald-900 transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#1a6b3a]" />
          <span>Install Briven App</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-bold text-slate-700 hover:text-emerald-900 transition-colors cursor-pointer"
          aria-label="Install Briven Pharmaceutical App"
        >
          <Download className="h-3.5 w-3.5 text-[#1a6b3a]" />
          <span className="hidden sm:inline">Install App</span>
          <span className="sm:hidden text-[11px]">Install</span>
        </button>
      )}

      {showIosGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
          onClick={() => setShowIosGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl border border-slate-100 space-y-4 text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#1a6b3a] border border-emerald-100">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Install Briven App on iPhone
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Full-screen &amp; offline access in 2 quick taps
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-sky-600 shadow-2xs">
                  <Share className="h-4 w-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-900">1. Tap Share</span>
                  <p className="text-[11px] text-slate-500">
                    Tap the Share icon in Safari&apos;s toolbar
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-emerald-700 shadow-2xs">
                  <PlusSquare className="h-4 w-4" />
                </div>
                <div>
                  <span className="font-bold text-slate-900">2. Tap &quot;Add to Home Screen&quot;</span>
                  <p className="text-[11px] text-slate-500">
                    Scroll down in the Share menu and tap Add
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 font-medium pt-0.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>Launches from your Home Screen just like a native app</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
