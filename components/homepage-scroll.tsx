"use client";

import { useEffect } from "react";
import { CarouselControls } from "./carousel-controls";

export function HomepageScroll() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const targets = document.querySelectorAll<HTMLElement>(
      ".home-page :is(.how-photo, .service-grid, .item-grid, .homepage-award figure, .trust-photo, .homepage-pricing .split-photo, .homepage-donation .split-photo, .blog-grid)",
    );
    const desktop = window.matchMedia("(min-width: 1024px)");
    function observeSections() {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.remove("homepage-scroll-ready");
            entry.target.classList.add("homepage-scroll-in");
            observer.unobserve(entry.target);
          }
        }
      }, { rootMargin: desktop.matches ? "0px 0px -96px 0px" : "0px" });

      for (const target of targets) {
        if (target.classList.contains("homepage-scroll-in")) continue;
        const revealLine = window.innerHeight - (desktop.matches ? 96 : 0);
        const top = target.getBoundingClientRect().top;
        if (target.matches(".how-photo") || top >= revealLine) {
          target.classList.toggle("homepage-scroll-ready", desktop.matches && top >= revealLine);
          observer.observe(target);
        }
      }
      return observer;
    }
    let observer = observeSections();
    const refresh = () => {
      observer.disconnect();
      targets.forEach((target) => target.classList.remove("homepage-scroll-ready"));
      observer = observeSections();
    };
    desktop.addEventListener("change", refresh);
    return () => {
      desktop.removeEventListener("change", refresh);
      observer.disconnect();
      targets.forEach((target) => target.classList.remove("homepage-scroll-in", "homepage-scroll-ready"));
    };
  }, []);

  return <CarouselControls />;
}
