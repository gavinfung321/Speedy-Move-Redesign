"use client";

import { useEffect } from "react";

export function OrderContents() {
  useEffect(() => {
    const menu = document.querySelector("nav.order-contents");
    const header = document.querySelector("header.site-nav");
    const list = menu?.querySelector("ol");
    const parent = menu?.parentElement;
    if (!parent || !list || !header) return;
    const links = Array.from(list.querySelectorAll("a"));
    const headings = links.map(link => document.getElementById(link.hash.slice(1)));
    let active = -1;
    const update = () => {
      const line = header.clientHeight + 68;
      let next = -1;
      headings.forEach((heading, i) => {
        if (heading && heading.getBoundingClientRect().top <= line) next = i;
      });
      if (next === active) return;
      links[active]?.removeAttribute("aria-current");
      active = next;
      const link = links[next];
      link?.setAttribute("aria-current", "location");
      if (!link) list.scrollLeft = 0;
      else if (!list.matches(":focus-within") || link === document.activeElement) {
        list.scrollLeft = link.offsetLeft + (link.offsetWidth - list.clientWidth) / 2;
      }
    };
    const resize = new ResizeObserver(() => {
      parent.style.setProperty("--order-header", header.clientHeight + "px");
      update();
    });
    resize.observe(header);
    resize.observe(parent);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
      parent.style.removeProperty("--order-header");
      links[active]?.removeAttribute("aria-current");
    };
  }, []);
  return null;
}
