const STEP = 8;
const TOP_ZONE = 80;
const HOLD = 300;

const popoverOpen = () => {
  try {
    return Boolean(document.querySelector(":popover-open"));
  } catch {
    return false;
  }
};

export default function BottomNavModule() {
  const nav = document.querySelector(".bottomNavJS");
  if (!nav) return;

  const root = document.documentElement;
  const media = window.matchMedia("(max-width: 1120px)");
  let lastY = window.scrollY;
  let queued = false;

  const setHidden = (hidden) => root.classList.toggle("is-bottom-nav-hidden", hidden);

  let holdUntil = 0;

  const update = () => {
    queued = false;
    const y = window.scrollY;
    const atEnd = y + window.innerHeight >= root.scrollHeight - 4;
    const holding = performance.now() < holdUntil;
    if (!media.matches || holding || y < TOP_ZONE || atEnd || popoverOpen() || nav.contains(document.activeElement)) {
      setHidden(false);
      lastY = y;
      return;
    }
    const delta = y - lastY;
    if (Math.abs(delta) < STEP) return;
    setHidden(delta > 0);
    lastY = y;
  };

  const queue = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(update);
  };

  const onToggle = (event) => {
    if (event.newState !== "open" && event.newState !== "closed") return;
    holdUntil = performance.now() + HOLD;
    setHidden(false);
    lastY = window.scrollY;
  };

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  document.addEventListener("beforetoggle", onToggle, true);
  document.addEventListener("toggle", onToggle, true);
  nav.addEventListener("focusin", () => setHidden(false));
  media.addEventListener("change", queue);
}
