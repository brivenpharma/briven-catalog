"use client";

import { useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { useCart } from "@/context/CartContext";

export default function CapacitorAppHandler() {
  const { isCartOpen, closeCart } = useCart();
  const isCartOpenRef = useRef(isCartOpen);
  const closeCartRef = useRef(closeCart);

  useEffect(() => {
    isCartOpenRef.current = isCartOpen;
    closeCartRef.current = closeCart;
  }, [isCartOpen, closeCart]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      }
      return;
    }

    let listenerHandle: { remove: () => Promise<void> } | null = null;

    App.addListener("backButton", ({ canGoBack }) => {
      if (isCartOpenRef.current) {
        closeCartRef.current();
        return;
      }

      const path = window.location.pathname.replace(/\/+$/, "") || "/";
      if (path === "/" || path === "/categories") {
        App.exitApp();
        return;
      }

      if (canGoBack) {
        window.history.back();
      } else {
        window.location.href = "/categories/";
      }
    }).then((handle) => {
      listenerHandle = handle;
    });

    return () => {
      listenerHandle?.remove();
    };
  }, []);

  return null;
}
