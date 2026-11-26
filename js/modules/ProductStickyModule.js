const FAR = "100000px";

export default function ProductStickyModule() {
  document.querySelectorAll(".productStickyJS").forEach((bar) => {
    const trigger = document.querySelector(".productStickyTriggerJS");
    const end = document.querySelector(".productStickyEndJS") || document.querySelector(".site-footer");
    let pastTrigger = !trigger;
    let endInView = false;

    const update = () => {
      const show = pastTrigger && !endInView;
      bar.classList.toggle("is-visible", show);
      bar.inert = !show;
      if (!show) bar.querySelectorAll("details[open]").forEach((item) => { item.open = false; });
    };

    if (trigger) {
      new IntersectionObserver(([entry]) => {
        pastTrigger = !entry.isIntersecting;
        update();
      }, { rootMargin: `0px 0px ${FAR} 0px` }).observe(trigger);
    }

    if (end) {
      new IntersectionObserver(([entry]) => {
        endInView = entry.isIntersecting;
        update();
      }, { rootMargin: `${FAR} 0px 0px 0px` }).observe(end);
    }

    update();
  });
}
