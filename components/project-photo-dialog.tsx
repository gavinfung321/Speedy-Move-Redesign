"use client";

import { useEffect, useRef } from "react";

export function ProjectPhotoDialog({ zh }: { zh: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const track = document.getElementById("project-track");
    if (!dialog || !track) return;
    function enlarge(event: MouseEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a.project-photo");
      const source = link && link.querySelector("img");
      if (!source || !dialog) return;
      event.preventDefault();
      const image = new Image();
      image.src = source.currentSrc || source.src;
      image.alt = source.alt;
      dialog.querySelector("figure")?.replaceChildren(image);
      dialog.showModal();
    }
    track.addEventListener("click", enlarge);
    return () => track.removeEventListener("click", enlarge);
  }, []);
  return (
    <dialog ref={ref} className="project-viewer" aria-label={zh ? "工程相片" : "Project photo"}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <form method="dialog"><button aria-label={zh ? "關閉" : "Close"}>×</button></form>
      <figure />
    </dialog>
  );
}
