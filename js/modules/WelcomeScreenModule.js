const LEAVE_FALLBACK = 1400;
const RIBBON_EXIT = 600;
const SWIPE = 42;
const LOAD_START = 0.6;
const LOAD_MIN = 1000;
const LOAD_MAX = 5000;
const LOADER_FADE = 450;
const INTRO_LOCK = 1200;
const INTRO_SETTLE = 1450;
const INTRO_STEP = 45;
const DOWN_KEYS = new Set(["ArrowDown", "PageDown", "End", " ", "Escape"]);
const UP_KEYS = new Set(["ArrowUp", "PageUp", "Home"]);
const SEEN_KEY = "rita-welcome-seen";

const markSeen = () => {
  try {
    window.localStorage.setItem(SEEN_KEY, "1");
  } catch (error) {
    return false;
  }
  return true;
};

export default function WelcomeScreenModule() {
  const root = document.documentElement;
  const screen = document.querySelector(".welcomeScreenJS");
  if (!screen || !root.classList.contains("is-welcome")) return;
  markSeen();

  const others = [...document.body.children]
    .filter((el) => el !== screen && el.tagName !== "SCRIPT" && el.tagName !== "DIALOG")
    .map((el) => ({ el, inert: el.inert }));
  const inDialog = (event) => Boolean(document.querySelector("dialog[open]") || event.target?.closest?.("dialog"));
  const restoration = "scrollRestoration" in window.history ? window.history.scrollRestoration : null;
  let leaving = false;
  let ready = false;
  let touch = null;

  const toTop = () => {
    const behavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = behavior;
  };

  const onWheel = (event) => {
    if (event.ctrlKey || inDialog(event)) return;
    event.preventDefault();
    if (event.deltaY > Math.abs(event.deltaX)) dismiss();
  };

  const onTouchStart = (event) => {
    touch = event.touches.length === 1 && !inDialog(event) ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  };

  const onTouchMove = (event) => {
    if (inDialog(event)) return;
    if (event.cancelable) event.preventDefault();
    if (!touch || event.touches.length !== 1) return;
    const travel = Math.abs(touch.y - event.touches[0].clientY);
    if (travel >= SWIPE && travel > Math.abs(event.touches[0].clientX - touch.x)) {
      touch = null;
      dismiss();
    }
  };

  const onTouchEnd = () => {
    touch = null;
  };

  const onKeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || inDialog(event)) return;
    if (UP_KEYS.has(event.key)) {
      event.preventDefault();
      return;
    }
    if (!DOWN_KEYS.has(event.key) || (event.key === " " && event.target.closest?.("a, button"))) return;
    event.preventDefault();
    dismiss({ focusPage: true });
  };

  const listen = (on) => {
    const method = on ? "addEventListener" : "removeEventListener";
    window[method]("wheel", onWheel, { passive: false });
    window[method]("touchstart", onTouchStart, { passive: true });
    window[method]("touchmove", onTouchMove, { passive: false });
    window[method]("touchend", onTouchEnd, { passive: true });
    window[method]("touchcancel", onTouchEnd, { passive: true });
    window[method]("keydown", onKeydown);
  };

  const split = (focusPage) => {
    const stage = screen.querySelector(".welcome-screen__stage");
    if (stage) {
      const line = stage.getBoundingClientRect().top - screen.getBoundingClientRect().top;
      screen.style.setProperty("--split", `${Math.round(line)}px`);
    }
    const lower = screen.cloneNode(true);
    lower.classList.remove("welcomeScreenJS");
    lower.classList.add("welcome-screen--lower");
    lower.removeAttribute("role");
    lower.setAttribute("aria-hidden", "true");
    lower.inert = true;
    lower.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    lower.querySelectorAll("img").forEach((img) => {
      img.loading = "eager";
      img.decoding = "sync";
    });
    screen.classList.add("is-split");
    screen.after(lower);
    void lower.offsetWidth;
    screen.classList.add("is-open");
    lower.classList.add("is-open");

    let timer = 0;
    const finish = (event) => {
      if (event && (event.target !== screen || event.propertyName !== "translate")) return;
      window.clearTimeout(timer);
      screen.removeEventListener("transitionend", finish);
      lower.remove();
      screen.hidden = true;
      root.classList.remove("is-welcome");
      others.forEach(({ el, inert }) => {
        el.inert = inert;
      });
      if (restoration !== null) window.history.scrollRestoration = restoration;
      if (focusPage) document.querySelector(".site-logo")?.focus({ preventScroll: true });
      document.dispatchEvent(new CustomEvent("welcome:dismissed"));
    };
    screen.addEventListener("transitionend", finish);
    timer = window.setTimeout(() => finish(), LEAVE_FALLBACK);
  };

  const startIntro = () => {
    const items = [...screen.querySelectorAll(".product-lineup__item")]
      .map((item) => ({ item, left: item.getBoundingClientRect().left }))
      .sort((a, b) => a.left - b.left);
    const first = Math.max(0, items.findIndex(({ item }) => item.getBoundingClientRect().right > 0));
    items.forEach(({ item }, index) => item.style.setProperty("--n", String(Math.max(0, index - first))));
    const shown = items.filter(({ item }) => {
      const box = item.getBoundingClientRect();
      return box.right > 0 && box.left < window.innerWidth;
    }).length;
    screen.classList.add("is-intro");
    window.setTimeout(() => screen.classList.add("is-settled"), INTRO_SETTLE + shown * INTRO_STEP);
    window.setTimeout(() => {
      ready = true;
    }, INTRO_LOCK);
  };

  const runLoader = () => {
    const loader = screen.querySelector(".welcomeLoaderJS");
    const count = screen.querySelector(".welcomeCountJS");
    if (!loader || !count) {
      startIntro();
      return;
    }
    const assets = [...screen.querySelectorAll("img:not([loading='lazy'])")];
    const total = assets.length + 1;
    let done = 0;
    const tick = () => {
      done += 1;
    };
    assets.forEach((img) => {
      if (img.complete) tick();
      else {
        img.addEventListener("load", tick, { once: true });
        img.addEventListener("error", tick, { once: true });
      }
    });
    document.fonts.ready.then(tick, tick);

    const start = performance.now();
    let shown = LOAD_START;
    const step = (now) => {
      const elapsed = now - start;
      const progress = elapsed >= LOAD_MAX ? 1 : Math.min(done / total, elapsed / LOAD_MIN);
      const target = LOAD_START + (1 - LOAD_START) * progress;
      shown += (target - shown) * 0.12;
      if (target >= 1 && shown > 0.996) shown = 1;
      count.textContent = String(Math.round(shown * 100));
      loader.style.setProperty("--load", shown.toFixed(3));
      if (shown < 1) {
        window.requestAnimationFrame(step);
        return;
      }
      screen.classList.add("is-loaded");
      window.setTimeout(startIntro, LOADER_FADE);
    };
    window.requestAnimationFrame(step);
  };

  function dismiss({ focusPage = false } = {}) {
    if (leaving || !ready) return;
    leaving = true;
    listen(false);
    const ribbons = screen.querySelectorAll(".wave-ribbon");
    ribbons.forEach((ribbon) => ribbon.classList.add("is-exiting"));
    window.setTimeout(() => split(focusPage), ribbons.length ? RIBBON_EXIT : 0);
  }

  others.forEach(({ el }) => {
    el.inert = true;
  });
  if (restoration !== null) window.history.scrollRestoration = "manual";
  toTop();
  window.addEventListener("load", toTop, { once: true });
  listen(true);
  screen.querySelector(".welcomeDismissJS")?.addEventListener("click", () => dismiss({ focusPage: true }));
  screen.classList.add("is-ready");
  screen.focus({ preventScroll: true });
  runLoader();
}
