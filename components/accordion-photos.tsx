"use client";

import { useEffect } from "react";

export function AccordionPhotos() {
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 800px)");
    const rows = document.querySelectorAll<HTMLElement>(
      "article.furniture-subservice :is(.chair-row, .quote-overview):has(details.clearance-info)",
    );
    const cleanups: (() => void)[] = [];

    function reset() {
      cleanups.splice(0).forEach((cleanup) => cleanup());
    }

    function sync() {
      reset();
      if (!desktop.matches) return;
      for (const row of rows) {
        const photo = row.querySelector<HTMLImageElement>(":scope > img");
        if (!photo) continue;
        const panels = Array.from(row.querySelectorAll<HTMLDetailsElement>("details.clearance-info"));
        const observer = new ResizeObserver(() => {
          // Undo only the extra centring caused by open answers. A tall
          // photo can already fill the collapsed row, so cap at its top.
          const extra = panels.reduce((sum, panel) => {
            if (!panel.open) return sum;
            return sum + (panel.querySelector(".faq-a")?.getBoundingClientRect().height ?? 0);
          }, 0);
          const space = row.getBoundingClientRect().height - photo.getBoundingClientRect().height;
          const shift = Math.max(0, Math.min(space, extra)) / 2;
          photo.style.translate = shift ? `0 -${shift}px` : "";
        });
        for (const element of [row, photo, ...panels]) observer.observe(element);
        cleanups.push(() => {
          observer.disconnect();
          photo.style.removeProperty("translate");
        });
      }
    }

    sync();
    desktop.addEventListener("change", sync);
    return () => {
      desktop.removeEventListener("change", sync);
      reset();
    };
  }, []);

  return null;
}
