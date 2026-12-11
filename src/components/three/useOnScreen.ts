"use client";
import { useEffect, useRef, useState } from "react";

/**
 * True only while the element is (nearly) in view and the tab is visible.
 * Used to stop WebGL render loops for canvases the visitor has scrolled past.
 */
export function useOnScreen<T extends Element>(margin = "100px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, [margin]);
  return { ref, on: inView && tabVisible };
}
