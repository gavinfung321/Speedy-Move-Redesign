"use client";

import { useEffect } from "react";

export function ResidentialNavigation() {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>("main .residential-jumps");
    const header = document.querySelector<HTMLElement>("header.site-nav");
    const root = nav?.closest("article");
    const row = nav?.querySelector<HTMLElement>("#residential-menu");
    if (!nav || !header || !root || !row) return;

    const housingMenu = nav.matches(".ph-nav");
    const clickRoot: HTMLElement = housingMenu ? root : nav;
    const updateFade = () => {
      nav.toggleAttribute("data-more", row.scrollLeft + row.clientWidth < row.scrollWidth - 1);
    };
    if (housingMenu) row.addEventListener("scroll", updateFade, { passive: true });
    const floating = housingMenu ? document.querySelector<HTMLAnchorElement>("a.whatsapp-float") : null;
    const previous = floating?.href;
    const quote = root.querySelector<HTMLAnchorElement>('.page-hero a[href*="wa.me"]');
    if (floating && quote) floating.href = quote.href;
    const links = Array.from(nav.querySelectorAll("a"));
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    const reveal = (link?: HTMLAnchorElement) => {
      if (!link || row.scrollWidth <= row.clientWidth) return;
      const item = link.getBoundingClientRect();
      const bounds = row.getBoundingClientRect();
      if (item.left < bounds.left || item.right > bounds.right) {
        row.scrollLeft += item.left - bounds.left + (item.width - bounds.width) / 2;
      }
    };
    // Native grouped details close the previous answer before the next paint.
    // Keep the selected summary in view for both pointer and keyboard activation.
    let restoreFrame = 0;
    const keepSummary = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || event.defaultPrevented) return;
      const summary = event.target.closest<HTMLElement>("details[name] > summary");
      const panel = summary?.parentElement;
      if (!summary || !panel || panel.hasAttribute("open")) return;
      const other = root.querySelector<HTMLDetailsElement>(
        'details[open][name="' + CSS.escape(panel.getAttribute("name")!) + '"]'
      );
      if (!other || !(other.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
      const before = summary.getBoundingClientRect().top;
      cancelAnimationFrame(restoreFrame);
      restoreFrame = requestAnimationFrame(() => {
        if (!panel.hasAttribute("open") || !summary.isConnected) return;
        const after = summary.getBoundingClientRect();
        const target = Math.max(header.offsetHeight + nav.offsetHeight + 12,
          Math.min(before, window.innerHeight - after.height - 80));
        const delta = after.top - target;
        if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: "instant" });
      });
    };
    if (housingMenu) root.addEventListener("click", keepSummary);
    let lastTarget: HTMLElement | null = null;
    const follow = (event: MouseEvent) => {
      if (event.target instanceof HTMLAnchorElement) {
        if (!event.target.matches('a[href^="#"]')) return;
        const heading = document.getElementById(event.target.hash.slice(1));
        if (!heading || !sections.includes(heading)) return;
        // The global header returns when scrolling back up. Reserve its height only then.
        if (housingMenu) {
          lastTarget?.style.removeProperty("scroll-margin-top");
          lastTarget = heading;
          const gap = nav.offsetHeight + 22;
          const down = heading.getBoundingClientRect().top > gap + 8;
          heading.style.scrollMarginTop = (gap + (down ? 0 : header.offsetHeight)) + "px";
        }
        heading.focus({ preventScroll: true });
      }
    };
    // Both comparisons explain scope, even though they follow the price tables.
    const scopeIndex = links.findIndex(link => link.hash === "#residential-scope");
    const stops = sections.map((section, index) => ({ section, index }));
    if (scopeIndex < 0) {
      stops.push({ section: document.getElementById("quote-checklist"), index: -1 });
    } else stops.push({ section: document.getElementById("strip-options"), index: scopeIndex },
      { section: document.getElementById("residential-related"), index: -1 });
    stops.sort((a, b) => (a.section?.getBoundingClientRect().top ?? 0) - (b.section?.getBoundingClientRect().top ?? 0));
    let current = -2;
    const update = () => {
      const line = header.offsetHeight + nav.offsetHeight + 44;
      let active = -1;
      stops.forEach(({ section, index }) => {
        if (section && section.getBoundingClientRect().top <= line) active = index;
      });
      if (active === current) return;
      current = active;
      links.forEach((link, i) => {
        if (active === i) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      reveal(links[active]);
    };
    const resize = () => {
      root.style.setProperty("--jump-header", header.offsetHeight + "px");
      update();
      reveal(links[current]);
      if (housingMenu) updateFade();
    };
    nav.dataset.ready = "";
    sections.forEach(section => section?.setAttribute("tabindex", "-1"));
    const observer = new ResizeObserver(resize);
    observer.observe(header);
    observer.observe(root);
    clickRoot.addEventListener("click", follow);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", resize);
    resize();
    return () => {
      if (floating && previous) floating.href = previous;
      observer.disconnect();
      delete nav.dataset.ready;
      sections.forEach(section => section?.removeAttribute("tabindex"));
      root.style.removeProperty("--jump-header");
      lastTarget?.style.removeProperty("scroll-margin-top");
      cancelAnimationFrame(restoreFrame);
      root.removeEventListener("click", keepSummary);
      clickRoot.removeEventListener("click", follow);
      row.removeEventListener("scroll", updateFade);
      nav.removeAttribute("data-more");
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
    };
  }, []);
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("main article:has(#project-track)");
    if (!root) return;
    // Keep the full copy readable without scripting and on desktop.
    const housing = !!root.querySelector(".ph-examples");
    const mobile = window.matchMedia(housing ? "(max-width: 799px)" : "(max-width: 767px)");
    const track = root.querySelector<HTMLElement>("#project-track")!;
    const controls = root.querySelector<HTMLElement>(".project-controls");
    if (!controls) return;
    const status = controls.querySelector("span")!;
    const [previous, next] = Array.from(controls.querySelectorAll("button"));
    const slides = Array.from(track.querySelectorAll(housing ? ":scope > div" : "article"));
    controls.dataset.ready = "";
    const syncProject = () => {
      if (!mobile.matches) {
        track.removeAttribute("tabindex");
        return;
      }
      track.tabIndex = 0;
      const current = Math.round(track.scrollLeft / (track.clientWidth || 1));
      const label = (current + 1) + " / " + slides.length;
      if (status.textContent !== label) status.textContent = label;
    };
    const showProject = (step: number) => {
      const current = Math.round(track.scrollLeft / track.clientWidth);
      const index = (current + step + slides.length) % slides.length;
      track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
      syncProject();
    };
    const projectKeys = (event: KeyboardEvent) => {
      if (mobile.matches && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        showProject(event.key === "ArrowLeft" ? -1 : 1);
      }
    };
    previous.onclick = () => showProject(-1);
    next.onclick = () => showProject(1);
    track.addEventListener("scroll", syncProject, { passive: true });
    track.addEventListener("keydown", projectKeys);
    const trackObserver = new ResizeObserver(syncProject);
    trackObserver.observe(track);
    syncProject();
    return () => {
      delete controls.dataset.ready;
      trackObserver.disconnect();
      track.removeEventListener("scroll", syncProject);
      track.removeEventListener("keydown", projectKeys);
      previous.onclick = next.onclick = null;
    };
  }, []);

  // Keep the original paragraphs visible on larger screens and without JavaScript.
  useEffect(() => {
    const repairs = document.querySelectorAll<HTMLElement>(".housing-repairs [data-repair-label]");
    if (!repairs.length) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const unwrap = () => repairs.forEach(p => {
      if (p.parentElement?.matches("details[name=housing-repairs]")) p.parentElement.replaceWith(p);
    });
    const configure = () => {
      unwrap();
      if (!mobile.matches) return;
      repairs.forEach(p => {
        const panel = document.createElement("details");
        panel.name = "housing-repairs";
        const summary = document.createElement("summary");
        summary.textContent = p.dataset.repairLabel!;
        p.replaceWith(panel);
        panel.append(summary, p);
      });
    };
    configure();
    mobile.addEventListener("change", configure);
    return () => {
      mobile.removeEventListener("change", configure);
      unwrap();
    };
  }, []);

  // Contractor disclosures also appear on pages without a project carousel.
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("main article.demolition-page");
    if (!root) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const topics = root.querySelectorAll<HTMLElement>(".contract-review .rate-band > div > div, .contract-topic, .special-topic, .management-topic, .ubw-notice");
    if (!topics.length) return;
    const groupOf = (topic: Element) => topic.closest(".special, .contract, .contract-review, .restaurant-management, .ubw-notice") ?? root;
    const configurePanels = () => {
      const initialized = new Set<Element>();
      topics.forEach((block, index) => {
        const heading = block.querySelector("h3")!;
        const button = block.querySelector("button");
        if (!mobile.matches) {
          if (button) heading.replaceChildren(...button.childNodes);
          button?.remove();
          return;
        }
        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "topic-toggle";
        const group = groupOf(block);
        trigger.setAttribute("aria-expanded", String(!block.matches(".ubw-notice") && !initialized.has(group)));
        initialized.add(group);
        const ids = Array.from(block.querySelectorAll(block.matches(".contract-topic, .special-topic, .management-topic, .ubw-notice") ? ":scope > .topic-body" : "p"), (paragraph, i) => {
          paragraph.id = `residential-info-${index}-${i}`;
          return paragraph.id;
        });
        trigger.setAttribute("aria-controls", ids.join(" "));
        trigger.append(...heading.childNodes);
        heading.append(trigger);
        trigger.onclick = () => {
          const opening = trigger.getAttribute("aria-expanded") !== "true";
          topics.forEach(topic => {
            if (groupOf(topic) !== group) return;
            const control = topic.querySelector(".topic-toggle");
            control?.setAttribute("aria-expanded", String(opening && control === trigger));
          });
        };
      });
    };
    configurePanels();
    mobile.addEventListener("change", configurePanels);
    return () => {
      mobile.removeEventListener("change", configurePanels);
      root.querySelectorAll(".topic-toggle").forEach(button => {
        button.replaceWith(...button.childNodes);
      });
    };
  }, []);
  return null;
}
