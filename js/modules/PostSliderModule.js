const MODES = [
  { key: "mobile", query: "(max-width: 680px)", options: { slidesPerView: "auto", centeredSlides: true, spaceBetween: 8 } },
  { key: "tablet", query: "(min-width: 681px) and (max-width: 1120px)", options: { slidesPerView: 2, spaceBetween: 16 } },
  { key: "desktop", query: "(min-width: 1121px)", options: { slidesPerView: 4, spaceBetween: 24 } },
];

const PER_VIEW = { mobile: "perViewMobile", tablet: "perViewTablet", desktop: "perView" };

export default function PostSliderModule() {
  if (typeof window.Swiper !== "function") return;

  document.querySelectorAll(".postSliderJS").forEach((root) => {
    const viewport = root.querySelector(".swiper");
    const count = viewport ? viewport.querySelectorAll(".swiper-slide").length : 0;
    if (count < 2) return;
    let swiper = null;

    const measure = () => {
      const media = viewport.querySelector(".post-card__media, .product-card__media");
      if (media) root.style.setProperty("--media-h", `${media.offsetHeight}px`);
    };

    const build = () => {
      const mode = MODES.find((entry) => window.matchMedia(entry.query).matches) || MODES[MODES.length - 1];
      const perView = Number(root.dataset[PER_VIEW[mode.key]]) || 0;
      let override = perView ? { slidesPerView: perView, centeredSlides: false } : {};
      if (perView && mode.key === "mobile") {
        const gap = Number(root.dataset.gapMobile) || mode.options.spaceBetween;
        const container = root.closest(".container");
        const gutter = container ? parseFloat(getComputedStyle(container).paddingLeft) || 0 : 0;
        root.style.setProperty("--rail-per-view", perView);
        root.style.setProperty("--rail-gap", `${gap}px`);
        override = { slidesPerView: "auto", centeredSlides: false, spaceBetween: gap, slidesOffsetBefore: gutter, slidesOffsetAfter: gutter };
      }
      swiper?.destroy(true, true);
      swiper = new window.Swiper(viewport, {
        ...mode.options,
        ...override,
        loop: true,
        loopedSlides: count,
        autoplay: { delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true },
        speed: 600,
        grabCursor: true,
        keyboard: { enabled: true, onlyInViewport: true },
        navigation: {
          prevEl: root.querySelector(".postSliderPrevJS"),
          nextEl: root.querySelector(".postSliderNextJS"),
        },
        a11y: { enabled: true, prevSlideMessage: root.dataset.prevLabel || "Previous post", nextSlideMessage: root.dataset.nextLabel || "Next post" },
        on: { resize: measure },
      });
      measure();
    };

    MODES.forEach((entry) => {
      window.matchMedia(entry.query).addEventListener("change", (event) => {
        if (event.matches) build();
      });
    });
    build();
  });
}
