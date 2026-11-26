const IN_FROM = 0.65;
const IN_SPAN = 0.45;
const HOLD = 0.15;
const PHASE = 1.1;
const PANEL = 0.6;
const TAIL = 0.2;
const SLIDE_RATE = 1.5;
const SPLIT_SPAN = 0.4;
const RISE_FROM = 0.05;
const RISE_SPAN = 0.4;
const GROW_FROM = 0.4;
const GROW_SPAN = 0.45;
const HEAD_SPAN = 0.35;
const GALLERY_AT = 0.25;
const BADGE_FROM = GROW_FROM + GROW_SPAN;
const BADGE_TURN = 0.2;

const clamp = (value) => Math.min(1, Math.max(0, value));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);
const VARS = ["--vm-in", "--vm-split", "--vm-rise", "--vm-grow", "--vm-head", "--vm-badge", "--vm-shift", "--vm-travel", "--spin"];

export default function VmRevealModule() {
  const media = window.matchMedia("(min-width: 1121px)");

  document.querySelectorAll(".vmRevealJS").forEach((root) => {
    const stage = root.querySelector(".vm-reveal__stage");
    const cover = root.querySelector(".vm-reveal__cover");
    const panel = root.querySelector(".vm-reveal__panel");
    const track = panel?.querySelector(".scroll-rail__track");
    if (!stage || !cover) return;
    let queued = false;
    let metrics = null;
    [...(track?.children || [])].forEach((item, index) => item.style.setProperty("--i", index));

    const measure = () => {
      const stageH = stage.offsetHeight;
      const coverH = cover.offsetHeight;
      const last = track?.lastElementChild;
      const slide = last ? Math.max(0, last.offsetLeft + last.offsetWidth + (parseFloat(getComputedStyle(track).paddingRight) || 0) - track.clientWidth) : 0;
      const start = coverH + stageH * HOLD;
      const phase = stageH * PHASE;
      const lift = panel ? stageH * PANEL : 0;
      const run = slide / SLIDE_RATE;
      metrics = { stageH, coverH, start, phase, lift, slide, run };
      root.style.setProperty("--vm-travel", `${Math.round(start + phase + lift + run + stageH * TAIL + stageH - coverH)}px`);
    };

    const offset = () => parseFloat(getComputedStyle(stage).top) || 0;

    const update = () => {
      queued = false;
      if (!media.matches) {
        metrics = null;
        root.classList.remove("is-linked", "is-gallery-in");
        VARS.forEach((name) => root.style.removeProperty(name));
        return;
      }
      root.classList.add("is-linked");
      if (!metrics) measure();
      const { stageH, coverH, start, phase, lift, slide, run } = metrics;
      const scrolled = offset() - root.getBoundingClientRect().top;
      const enter = clamp((scrolled - (coverH - stageH * IN_FROM)) / (stageH * IN_SPAN));
      const progress = clamp((scrolled - start) / phase);
      const rise = lift ? clamp((scrolled - start - phase) / lift) : 1;
      const shift = run ? clamp((scrolled - start - phase - lift) / run) : 0;
      root.style.setProperty("--vm-in", ease(enter).toFixed(3));
      root.style.setProperty("--vm-split", ease(clamp(progress / SPLIT_SPAN)).toFixed(3));
      root.style.setProperty("--vm-rise", ease(clamp((progress - RISE_FROM) / RISE_SPAN)).toFixed(3));
      root.style.setProperty("--vm-grow", ease(clamp((progress - GROW_FROM) / GROW_SPAN)).toFixed(3));
      root.classList.toggle("is-gallery-in", rise >= GALLERY_AT);
      root.style.setProperty("--vm-head", ease(clamp(rise / HEAD_SPAN)).toFixed(3));
      root.style.setProperty("--vm-badge", ease(clamp((progress - BADGE_FROM) / (1 - BADGE_FROM))).toFixed(3));
      root.style.setProperty("--vm-shift", `${(-shift * slide).toFixed(1)}px`);
      root.style.setProperty("--spin", `${((window.scrollY * BADGE_TURN) % 360).toFixed(1)}deg`);
    };

    const queue = () => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(update);
    };

    const reset = () => {
      metrics = null;
      queue();
    };

    panel?.addEventListener("focusin", (event) => {
      if (!media.matches || !metrics || !event.target.matches(":focus-visible")) return;
      const item = event.target.closest(".scroll-rail__item");
      const inset = track ? parseFloat(getComputedStyle(track).paddingLeft) || 0 : 0;
      const after = Boolean(track && track.compareDocumentPosition(event.target) & Node.DOCUMENT_POSITION_FOLLOWING);
      const want = item && metrics.slide ? clamp((item.offsetLeft - inset) / metrics.slide) : Number(after);
      const sceneTop = root.getBoundingClientRect().top + window.scrollY - offset();
      window.scrollTo({ top: sceneTop + metrics.start + metrics.phase + metrics.lift + want * metrics.run, behavior: "instant" });
    });

    const observer = new ResizeObserver(reset);
    [cover, stage, track?.lastElementChild].forEach((el) => {
      if (el) observer.observe(el);
    });

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", reset);
    media.addEventListener("change", reset);
    update();
  });
}
