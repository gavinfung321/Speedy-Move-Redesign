"use client";

import { useEffect, useRef } from "react";

export function HomeReviewDialog({ language }: { language: "en" | "zh" }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const content = contentRef.current;
    if (!dialog || !content) return;

    const cleanups: (() => void)[] = [];
    for (const card of document.querySelectorAll(".home-reviews .review-grid blockquote, .furniture-reviews .google-track blockquote, .home-page .google-track blockquote:has(.review-more)")) {
      const details = card.querySelector("details");
      const label = details?.querySelector(".review-more")?.textContent;
      const person = card.querySelector(".google-person");
      const stars = card.querySelector(".review-stars");
      const excerpt = card.querySelector(":scope > p:not(.review-stars)")?.textContent;
      const rest = details?.querySelector("p")?.textContent;
      if (!details || !label || !person || !stars || !excerpt || !rest) continue;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "open-review";
      button.textContent = label;
      button.setAttribute("aria-haspopup", "dialog");
      button.onclick = () => {
        const fullText = document.createElement("p");
        fullText.className = "full-review-text";
        fullText.textContent = excerpt.trim() + (language === "en" ? " " : "") + rest.trim();
        content.replaceChildren(person.cloneNode(true), stars.cloneNode(true), fullText);
        opener.current = button;
        dialog.showModal();
        content.scrollTop = 0;
      };
      details.before(button);
      details.hidden = true;
      cleanups.push(() => {
        button.remove();
        details.hidden = false;
      });
    }
    return () => { for (const cleanup of cleanups) cleanup(); };
  }, [language]);

  return (
    <dialog ref={dialogRef} className="home-review-dialog"
      aria-label={language === "en" ? "Full customer review" : "完整客戶評價"}
      onClose={() => opener.current?.focus({ preventScroll: true })}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="review-dialog-card">
        <form method="dialog"><button className="close-review" aria-label={language === "en" ? "Close review" : "關閉評價"}>×</button></form>
        <div className="review-dialog-content" ref={contentRef} />
      </div>
    </dialog>
  );
}
