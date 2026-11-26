const DRAG_START = 6;
const SETTLE = 600;

export default function ScrollRailModule() {
  document.querySelectorAll(".scrollRailJS").forEach((root) => {
    const track = root.querySelector(".scrollRailTrackJS");
    if (!track) return;
    const prev = root.querySelector(".scrollRailPrevJS");
    const next = root.querySelector(".scrollRailNextJS");
    let pointer = null;
    let startX = 0;
    let startLeft = 0;
    let moved = false;

    const step = () => {
      const item = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return item ? item.getBoundingClientRect().width + gap : track.clientWidth;
    };

    const sync = () => {
      const max = track.scrollWidth - track.clientWidth;
      root.classList.toggle("is-scrollable", max > 1);
      if (prev) prev.disabled = track.scrollLeft <= 1;
      if (next) next.disabled = track.scrollLeft >= max - 1;
    };

    const settle = () => {
      const size = step();
      const max = track.scrollWidth - track.clientWidth;
      const target = Math.min(max, Math.round(track.scrollLeft / size) * size);
      track.scrollTo({ left: target, behavior: "smooth" });
      const release = () => root.classList.remove("is-dragging");
      track.addEventListener("scrollend", release, { once: true });
      window.setTimeout(release, SETTLE);
    };

    prev?.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next?.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));

    track.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      pointer = event.pointerId;
      startX = event.clientX;
      startLeft = track.scrollLeft;
      moved = false;
    });

    track.addEventListener("pointermove", (event) => {
      if (event.pointerId !== pointer) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) < DRAG_START) return;
      if (!moved) {
        moved = true;
        root.classList.add("is-dragging");
        track.setPointerCapture(pointer);
      }
      track.scrollLeft = startLeft - dx;
    });

    const end = (event) => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      if (moved) settle();
    };

    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);
    track.addEventListener("dragstart", (event) => event.preventDefault());
    track.addEventListener("click", (event) => {
      if (!moved) return;
      moved = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  });
}
