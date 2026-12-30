"use client";

import { useEffect } from "react";

function activateTab(id: string) {
  const panel = document.getElementById(id);
  if (!panel?.classList.contains("demo-service")) return false;
  document.querySelectorAll(".demo-service.is-active").forEach((node) => node.classList.remove("is-active"));
  document.querySelectorAll(".demo-services a.is-active").forEach((node) => node.classList.remove("is-active"));
  panel.classList.add("is-active");
  document.querySelector(`.demo-services a[href="#${CSS.escape(id)}"]`)?.classList.add("is-active");
  return true;
}

/** Keep demolition scope tabs in place — hash :target alone scrolls the panel to the top. */
export function DemoServiceTabs() {
  useEffect(() => {
    const root = document.querySelector("article.service-page");
    if (!root) return;

    const fromHash = () => {
      const id = decodeURIComponent(location.hash.replace(/^#/, ""));
      if (id && activateTab(id)) return;
      // Jumping to pricing or returning to Services must preserve the selected trade.
      if (root.querySelector("#parent-services") && root.querySelector(".demo-service.is-active")) return;
      const first = root.querySelector(".demo-service");
      if (first?.id) activateTab(first.id);
    };
    fromHash();

    const onClick = (event: Event) => {
      const mouse = event as MouseEvent;
      const link = (mouse.target as Element | null)?.closest?.(".demo-services a[href^='#tab-']");
      if (!link || !root.contains(link)) return;
      const href = link.getAttribute("href");
      if (!href?.startsWith("#")) return;
      const id = decodeURIComponent(href.slice(1));
      if (!activateTab(id)) return;
      mouse.preventDefault();
      const { pathname, search } = window.location;
      history.replaceState(null, "", `${pathname}${search}${href}`);
    };

    root.addEventListener("click", onClick);
    window.addEventListener("hashchange", fromHash);
    return () => {
      root.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", fromHash);
    };
  }, []);

  return null;
}
