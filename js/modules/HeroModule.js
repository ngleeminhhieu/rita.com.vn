const FALLBACK_DELAY = 6000;

const toMs = (value) => {
  const text = value.trim();
  const amount = parseFloat(text);
  if (!Number.isFinite(amount) || amount <= 0) return FALLBACK_DELAY;
  return text.endsWith("ms") ? amount : amount * 1000;
};

export default function HeroModule() {
  const hero = document.querySelector(".heroJS");
  const slider = hero?.querySelector(".heroSliderJS");
  if (!slider || typeof window.Swiper !== "function") return;

  const total = slider.querySelectorAll(".swiper-slide").length;
  const delay = toMs(window.getComputedStyle(hero).getPropertyValue("--hero-delay"));
  const waiting = document.documentElement.classList.contains("is-welcome");

  const swiper = new window.Swiper(slider, {
    slidesPerView: 1,
    speed: 900,
    rewind: total > 1,
    effect: "fade",
    fadeEffect: { crossFade: true },
    autoplay: total > 1 ? { delay, disableOnInteraction: false } : false,
    keyboard: {
      enabled: true,
      onlyInViewport: true,
    },
    navigation: {
      prevEl: hero.querySelector(".sliderPrevJS"),
      nextEl: hero.querySelector(".sliderNextJS"),
    },
    a11y: {
      enabled: true,
      prevSlideMessage: "Previous banner",
      nextSlideMessage: "Next banner",
      firstSlideMessage: "This is the first banner",
      lastSlideMessage: "This is the last banner",
    },
  });

  if (waiting && swiper.autoplay) {
    swiper.autoplay.stop();
    document.addEventListener("welcome:dismissed", () => swiper.autoplay.start(), { once: true });
  }
}
