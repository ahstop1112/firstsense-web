"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Resets scroll position to top on route change.
 * Placed in layout to trigger when route pathname changes.
 * Does not interfere with hash navigation (browser handles it after page renders).
 */
export function ScrollRestoration() {
  const pathname = usePathname();
  const prevPathRef = useRef<string>(pathname);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      // Scroll to top in next frame after DOM updates
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
      });
    }
  }, [pathname]);

  return null;
}
