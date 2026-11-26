import HeaderModule from "./modules/HeaderModule.js";
import HeaderSearchModule from "./modules/HeaderSearchModule.js";
import SiteMenuModule from "./modules/SiteMenuModule.js";
import MobileMenuModule from "./modules/MobileMenuModule.js";

const SHARED = [
  HeaderModule,
  HeaderSearchModule,
  SiteMenuModule,
  MobileMenuModule,
];

const ON_DEMAND = [
  [".welcomeScreenJS", () => import("./modules/WelcomeScreenModule.js")],
  [".waveRibbonJS", () => import("./modules/WaveRibbonModule.js")],
  [".productLineupJS", () => import("./modules/ProductLineupModule.js")],
  [".heroJS", () => import("./modules/HeroModule.js")],
  [".loadMoreJS", () => import("./modules/LoadMoreModule.js")],
  [".filterJS", () => import("./modules/FilterModule.js")],
  [".stackRevealJS", () => import("./modules/StackRevealModule.js")],
  [".canSpinJS", () => import("./modules/CanSpinModule.js")],
  [".countUpJS", () => import("./modules/CountUpModule.js")],
  [".cardDeckJS", () => import("./modules/CardDeckModule.js")],
  [".popupJS", () => import("./modules/PopupModule.js")],
  [".formatViewerJS", () => import("./modules/FormatViewerModule.js")],
  [".formatExplorerJS", () => import("./modules/FormatExplorerModule.js")],
  [".marqueeJS", () => import("./modules/MarqueeModule.js")],
  [".tickerCloseJS", () => import("./modules/TickerModule.js")],
  [".mapPinsJS", () => import("./modules/MapPinsModule.js")],
  [".relocateJS", () => import("./modules/RelocateModule.js")],
  [".charCountJS", () => import("./modules/CharCountModule.js")],
  [".processPathJS", () => import("./modules/ProcessPathModule.js")],
  [".slideStackJS", () => import("./modules/SlideStackModule.js")],
  [".fadeSlidesJS", () => import("./modules/FadeSlidesModule.js")],
  [".awardShowJS", () => import("./modules/AwardShowModule.js")],
  [".autoplayVideoJS", () => import("./modules/AutoplayVideoModule.js")],
  [".productStickyJS", () => import("./modules/ProductStickyModule.js")],
  [".bottomNavJS", () => import("./modules/BottomNavModule.js")],
  [".vmRevealJS", () => import("./modules/VmRevealModule.js")],
  [".scrollRailJS", () => import("./modules/ScrollRailModule.js")],
  [".flavorSelectJS", () => import("./modules/FlavorSelectModule.js")],
  [".spotLinkJS", () => import("./modules/SpotLinkModule.js")],
  [".photoStripJS", () => import("./modules/PhotoStripModule.js")],
  [".cardSliderJS", () => import("./modules/CardSliderModule.js")],
  [".postSliderJS", () => import("./modules/PostSliderModule.js")],
  [".categoryDataJS", () => import("./modules/CategoryPageModule.js")],
  [".readMoreJS", () => import("./modules/ReadMoreModule.js")],
  [".inlineMoreJS", () => import("./modules/InlineMoreModule.js")],
  [".bottomSheetJS", () => import("./modules/BottomSheetModule.js")],
  [".blogCategoriesJS, .postContentJS, .shareJS, .tocJS", () => import("./modules/BlogModule.js")],
  ["[data-fancybox]", () => import("./modules/LightboxModule.js")],
];

const start = (module) => {
  try {
    module();
  } catch (error) {
    console.error(`${module.name || "module"} failed to start`, error);
  }
};

const init = () => {
  SHARED.forEach(start);
  ON_DEMAND.forEach(([selector, load]) => {
    if (!document.querySelector(selector)) return;
    load()
      .then(({ default: module }) => start(module))
      .catch((error) => console.error(`module for ${selector} failed to load`, error));
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
