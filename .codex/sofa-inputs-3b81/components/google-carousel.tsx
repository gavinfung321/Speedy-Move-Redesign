"use client";

import { useEffect } from "react";

export function GoogleCarousel() {
  useEffect(() => {
    const track = document.querySelector<HTMLElement>(".google-track");
    const prev = document.querySelector<HTMLButtonElement>(".google-arrow-prev");
    const next = document.querySelector<HTMLButtonElement>(".google-arrow-next");
    if (!track || !prev || !next) return;

    track.querySelectorAll("[data-clone]").forEach((clone) => clone.remove());
    const grid = track.closest(".home-page .home-reviews")?.querySelector<HTMLElement>(":scope > .review-grid");
    const featured = grid ? [...track.querySelectorAll<HTMLElement>(":scope > blockquote[data-featured]")] : [];
    const additionalRecent = grid ? [...grid.querySelectorAll<HTMLElement>(":scope > blockquote")] : [];
    const singleCard = window.matchMedia("(width < 880px)");

    const cards = () => [...track.querySelectorAll<HTMLElement>("blockquote")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const spots = () => {
      const items = cards();
      const origin = items[0]?.offsetLeft ?? 0;
      return items.map((card) => card.offsetLeft - origin);
    };
    const pageSize = () => {
      const card = cards()[0];
      if (!card) return 1;
      return Math.max(1, Math.round(track.clientWidth / card.getBoundingClientRect().width));
    };
    const lastIndex = () => Math.max(0, cards().length - pageSize());
    const nearest = () => {
      const places = spots();
      let index = 0;
      places.forEach((place, item) => {
        if (Math.abs(place - track.scrollLeft) < Math.abs(places[index] - track.scrollLeft)) index = item;
      });
      return Math.min(index, lastIndex());
    };

    const markSnaps = () => {
      const end = lastIndex();
      cards().forEach((card, index) => {
        card.style.scrollSnapAlign = index <= end ? "start" : "none";
      });
    };

    const furniture = !!track.closest(".furniture-reviews");
    const circular = () => furniture || (!!grid && singleCard.matches);
    const syncEnds = (index = nearest()) => {
      const end = lastIndex();
      prev.disabled = !end || (!circular() && index <= 0);
      next.disabled = !end || (!circular() && index >= end);
    };

    const move = (direction: number) => {
      const places = spots();
      const index = nearest();
      const end = lastIndex();
      const nextIndex = index + direction;
      const wrap = circular() && (nextIndex < 0 || nextIndex > end);
      const target = wrap ? (nextIndex < 0 ? end : 0) : Math.min(end, Math.max(0, nextIndex));
      if (target === index) return;
      syncEnds(target);
      track.scrollTo({ left: places[target] ?? 0, behavior: wrap ? "instant" : motion });
    };

    const settle = () => {
      const places = spots();
      const end = lastIndex();
      const max = places[end] ?? 0;
      if (track.scrollLeft > max + 1) {
        track.scrollTo({ left: max, behavior: "auto" });
        return;
      }
      syncEnds();
    };

    const onResize = () => {
      markSnaps();
      settle();
    };

    // Move the original cards so review dialogs and keyboard controls stay attached.
    const layoutReviews = () => {
      if (!grid) return;
      const compact = singleCard.matches;
      // The first three recent reviews stay in the track at every width.
      const secondary = compact ? additionalRecent : featured;
      secondary.forEach(card => card.style.removeProperty("scroll-snap-align"));
      if (grid.hidden !== compact) {
        grid.append(...secondary);
        track.append(...(compact ? featured : additionalRecent));
      }
      grid.hidden = compact;
      track.scrollTo({ left: 0, behavior: "instant" });
      onResize();
    };
    layoutReviews();
    singleCard.addEventListener("change", layoutReviews);
    markSnaps();
    syncEnds(0);
    const onPrev = () => move(-1);
    const onNext = () => move(1);
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    track.addEventListener("scrollend", settle);
    window.addEventListener("resize", onResize);

    return () => {
      singleCard.removeEventListener("change", layoutReviews);
      if (grid) {
        grid.append(...additionalRecent);
        track.append(...featured);
        grid.hidden = true;
        additionalRecent.forEach(card => card.style.removeProperty("scroll-snap-align"));
        featured.forEach(card => card.style.removeProperty("scroll-snap-align"));
      }
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      track.removeEventListener("scrollend", settle);
      window.removeEventListener("resize", onResize);
      cards().forEach((card) => {
        card.style.scrollSnapAlign = "";
      });
    };
  }, []);

  return null;
}
