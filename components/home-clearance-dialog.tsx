"use client";

import { useEffect, useRef } from "react";

export function HomeClearanceDialog({ language = "zh" }: { language?: "en" | "zh" }) {
  const english = language === "en";
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const link = document.querySelector<HTMLAnchorElement>("#collection-scope .home-clearance-film");
    const video = dialog?.querySelector("video");
    if (!dialog || !link || !video) return;

    function open(event: MouseEvent) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog!.showModal();
      video!.play().catch(() => {}); // Native controls allow manual playback if autoplay is blocked.
    }
    function reset() {
      video!.pause();
      video!.currentTime = 0;
      link!.focus({ preventScroll: true });
    }
    link.addEventListener("click", open);
    dialog.addEventListener("close", reset);
    return () => {
      link.removeEventListener("click", open);
      dialog.removeEventListener("close", reset);
    };
  }, []);

  return (
    <dialog ref={ref} className="clearance-dialog" aria-label={english ? "Flat after clearance" : "全屋清場後實況"}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div>
        <form method="dialog"><button type="submit">{english ? "Close ×" : "關閉 ×"}</button></form>
        <video controls muted playsInline preload="none" poster="/furniture-disposal/home-after.webp"
          src="/furniture-disposal/home-after.mp4" aria-label={english ? "Walkthrough of the cleared flat" : "全屋清場後的單位實況"} />
      </div>
    </dialog>
  );
}
