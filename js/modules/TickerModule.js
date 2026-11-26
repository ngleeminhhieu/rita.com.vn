const CLOSED_KEY = "rita-ticker-closed";
const SHOW_AT = 8;

export default function TickerModule() {
  const root = document.documentElement;
  let queued = false;

  const sync = () => {
    queued = false;
    root.classList.toggle("is-ticker-hidden", window.scrollY > SHOW_AT);
  };

  window.addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(sync);
  }, { passive: true });
  sync();

  document.querySelectorAll(".tickerCloseJS").forEach((button) => {
    button.addEventListener("click", () => {
      try {
        window.localStorage.setItem(CLOSED_KEY, "1");
      } catch (error) {
        button.dataset.unsaved = "true";
      }
      root.classList.remove("has-ticker");
      document.querySelector(".siteHeaderJS a, .siteHeaderJS button:not(.tickerCloseJS)")?.focus({ preventScroll: true });
    });
  });
}
