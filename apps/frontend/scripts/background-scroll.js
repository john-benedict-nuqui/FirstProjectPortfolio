const root = document.documentElement;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let colorTimer = 0;
let scrollEndTimer = 0;
let isScrolling = false;
let previousHue = -1;

const changeBackgroundColor = () => {
  let hue;
  do {
    hue = Math.floor(Math.random() * 46) - 25;
  } while (hue === previousHue);
  previousHue = hue;
  root.style.setProperty("--page-water-hue", `${hue}deg`);
  colorTimer = window.setTimeout(
    changeBackgroundColor,
    isScrolling ? 1000 : 2000,
  );
};

const handleScroll = () => {
  if (!isScrolling) {
    isScrolling = true;
    window.clearTimeout(colorTimer);
    colorTimer = window.setTimeout(changeBackgroundColor, 500);
  }

  window.clearTimeout(scrollEndTimer);
  scrollEndTimer = window.setTimeout(() => {
    isScrolling = false;
    window.clearTimeout(colorTimer);
    colorTimer = window.setTimeout(changeBackgroundColor, 1000);
  }, 180);
};

if (!reducedMotion.matches) {
  window.addEventListener("scroll", handleScroll, { passive: true });
  colorTimer = window.setTimeout(changeBackgroundColor, 1000);
}
