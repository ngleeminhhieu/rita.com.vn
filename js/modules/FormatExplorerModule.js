const IMG = "./assets/images/";
const SHOT_OVERVIEW = `${IMG}ws-containers.webp`;
const SHOT_CONTAINER = `${IMG}fmt-container.webp`;

const LOAD_ROWS = [
  ["ft20", "20 ft", "6.06 m", "2.44 m", "2.59 m"],
  ["ft40", "40 ft", "12.19 m", "2.44 m", "2.59 m"],
  ["hc40", "40 ft High Cube", "12.19 m", "2.44 m", "2.90 m"],
];

const loadTable = (load) => {
  const rows = LOAD_ROWS
    .map(([key, name, length, width, height]) => `<tr><th scope="row">${name}</th><td>${length}</td><td>${width}</td><td>${height}</td><td>≈ ${load[key]} ${load.unit}</td></tr>`)
    .join("");
  return `<div class="format-load">
      <div class="format-load__scroll">
        <table class="format-load__table">
          <thead><tr><th scope="col">Container</th><th scope="col">Length</th><th scope="col">Width</th><th scope="col">Height</th><th scope="col">Quantity</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <p class="format-load__note">Minimum order: <strong>one 20 ft container</strong></p>
    </div>`;
};

export default function FormatExplorerModule() {
  document.querySelectorAll(".formatExplorerJS").forEach((root) => {
    const source = root.querySelector(".formatDataJS");
    const shotsBox = root.querySelector(".formatShotsJS");
    const thumbs = root.querySelector(".formatThumbsJS");
    const sizes = root.querySelector(".formatSizesJS");
    const nameBox = root.querySelector(".formatNameJS");
    const custom = root.querySelector(".formatCustomJS");
    const customShot = root.querySelector(".formatCustomShotJS");
    const prev = root.querySelector(".formatPrevJS");
    const next = root.querySelector(".formatNextJS");
    const materials = [...root.querySelectorAll("[data-material]")];
    if (!source || !shotsBox || !thumbs || !sizes || !materials.length) return;

    let formats = [];
    try {
      formats = JSON.parse(source.textContent);
    } catch {
      return;
    }
    if (!formats.length) return;

    let material = materials.find((button) => button.classList.contains("is-active"))?.dataset.material ?? materials[0].dataset.material;
    let sizeIndex = 0;
    let shotIndex = 0;
    let shots = [];

    const inMaterial = () => formats.filter((format) => format.material === material);

    const shotsOf = (format) => {
      const list = format.images.map((src) => ({ src, thumb: src, label: format.name }));
      if (!format.load) return list;
      list.push({ src: SHOT_OVERVIEW, thumb: SHOT_OVERVIEW, label: "Container sizes" });
      list.push({ load: format.load, thumb: SHOT_CONTAINER, label: "Container loading" });
      return list;
    };

    const paintShot = () => {
      const shot = shots[shotIndex];
      if (!shot) return;
      shotsBox.innerHTML = `<figure class="format-explorer__shot">${shot.load ? loadTable(shot.load) : `<img src="${shot.src}" alt="${shot.label}" decoding="async" draggable="false">`}</figure>`;
      [...thumbs.children].forEach((thumb, index) => {
        thumb.classList.toggle("is-active", index === shotIndex);
        thumb.setAttribute("aria-pressed", String(index === shotIndex));
      });
      const single = shots.length < 2;
      if (prev) prev.hidden = single;
      if (next) next.hidden = single;
    };

    const paintStage = () => {
      const format = inMaterial()[sizeIndex];
      if (!format) return;
      if (nameBox) nameBox.textContent = format.name;
      const isCustom = !format.load;
      root.classList.toggle("is-custom", isCustom);
      if (custom) custom.hidden = !isCustom;
      if (isCustom) {
        if (customShot && format.images[0]) customShot.src = format.images[0];
        shots = [];
        shotsBox.innerHTML = "";
        thumbs.innerHTML = "";
        if (prev) prev.hidden = true;
        if (next) next.hidden = true;
        return;
      }
      shots = shotsOf(format);
      shotIndex = 0;
      thumbs.innerHTML = shots
        .map((shot, index) => `<button class="format-thumb" type="button" data-shot="${index}" aria-pressed="false" aria-label="${shot.label}"><img src="${shot.thumb}" alt="" loading="lazy" decoding="async"></button>`)
        .join("");
      paintShot();
    };

    const paintSizes = () => {
      sizeIndex = 0;
      sizes.innerHTML = inMaterial()
        .map((format, index) => `<button class="format-cell${index === 0 ? " is-active" : ""}" type="button" role="tab" aria-selected="${index === 0}" data-size="${index}"><span class="format-cell__media"><img src="${format.images[0]}" alt="" loading="lazy" decoding="async"></span><span class="format-cell__name">${format.name}</span></button>`)
        .join("");
      paintStage();
    };

    materials.forEach((button) => {
      button.addEventListener("click", () => {
        if (button.dataset.material === material) return;
        material = button.dataset.material;
        materials.forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", String(active));
        });
        paintSizes();
      });
    });

    sizes.addEventListener("click", (event) => {
      const cell = event.target.closest("[data-size]");
      if (!cell) return;
      sizeIndex = Number(cell.dataset.size);
      [...sizes.children].forEach((item) => {
        const active = item === cell;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      paintStage();
    });

    thumbs.addEventListener("click", (event) => {
      const thumb = event.target.closest("[data-shot]");
      if (!thumb) return;
      shotIndex = Number(thumb.dataset.shot);
      paintShot();
    });

    const step = (delta) => {
      if (shots.length < 2) return;
      shotIndex = (shotIndex + delta + shots.length) % shots.length;
      paintShot();
    };
    prev?.addEventListener("click", () => step(-1));
    next?.addEventListener("click", () => step(1));

    const stage = shotsBox.closest(".format-explorer__stage");
    let dragX = null;
    let dragY = 0;
    stage?.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || shots.length < 2 || event.target.closest("button, .format-load__scroll")) return;
      dragX = event.clientX;
      dragY = event.clientY;
    });
    stage?.addEventListener("pointerup", (event) => {
      if (dragX === null) return;
      const dx = event.clientX - dragX;
      const dy = event.clientY - dragY;
      dragX = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    });
    stage?.addEventListener("pointercancel", () => {
      dragX = null;
    });

    paintSizes();
  });
}
