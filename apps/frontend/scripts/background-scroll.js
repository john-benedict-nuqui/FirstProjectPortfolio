const root = document.documentElement;
let updateFrame = 0;

const updateBackgroundHue = () => {
  updateFrame = 0;
  const maxScroll = root.scrollHeight - window.innerHeight;
  const progress =
    maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  root.style.setProperty("--page-water-hue", `${Math.round(progress * 150)}deg`);
};

const scheduleBackgroundHueUpdate = () => {
  if (updateFrame === 0) {
    updateFrame = window.requestAnimationFrame(updateBackgroundHue);
  }
};

window.addEventListener("scroll", scheduleBackgroundHueUpdate, {
  passive: true,
});
window.addEventListener("resize", scheduleBackgroundHueUpdate);
scheduleBackgroundHueUpdate();
