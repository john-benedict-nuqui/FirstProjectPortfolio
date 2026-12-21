let fullscreenHistoryEntry = false;
const fullscreenPointers = new Map();
let pinchStartDistance = 0;
let pinchStartScale = 1;

const getFullscreenImage = () => {
  const image = document.fullscreenElement;
  return image instanceof HTMLImageElement && image.matches("#journey .img_s3")
    ? image
    : null;
};

const getFullscreenScale = (image) =>
  Number(image.dataset.fullscreenScale || 1);

const setFullscreenScale = (image, scale) => {
  const boundedScale = Math.min(5, Math.max(1, scale));
  image.dataset.fullscreenScale = String(boundedScale);
  image.style.setProperty("--fullscreen-scale", String(boundedScale));
};

const pointerDistance = (first, second) =>
  Math.hypot(first.x - second.x, first.y - second.y);

document.addEventListener(
  "wheel",
  (event) => {
    const image = getFullscreenImage();
    if (!image) {
      return;
    }

    event.preventDefault();
    setFullscreenScale(
      image,
      getFullscreenScale(image) * Math.exp(-event.deltaY * 0.001)
    );
  },
  { passive: false }
);

document.addEventListener("pointerdown", (event) => {
  const image = getFullscreenImage();
  if (event.target !== image) {
    return;
  }

  fullscreenPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  image.setPointerCapture(event.pointerId);

  if (fullscreenPointers.size === 2) {
    const [first, second] = [...fullscreenPointers.values()];
    pinchStartDistance = pointerDistance(first, second);
    pinchStartScale = getFullscreenScale(image);
  }
});

document.addEventListener("pointermove", (event) => {
  if (!fullscreenPointers.has(event.pointerId)) {
    return;
  }

  fullscreenPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  const image = getFullscreenImage();
  if (!image || fullscreenPointers.size !== 2 || pinchStartDistance === 0) {
    return;
  }

  event.preventDefault();
  const [first, second] = [...fullscreenPointers.values()];
  setFullscreenScale(
    image,
    pinchStartScale * (pointerDistance(first, second) / pinchStartDistance)
  );
});

const releaseFullscreenPointer = (event) => {
  fullscreenPointers.delete(event.pointerId);
  if (fullscreenPointers.size < 2) {
    pinchStartDistance = 0;
  }
};

document.addEventListener("pointerup", releaseFullscreenPointer);
document.addEventListener("pointercancel", releaseFullscreenPointer);

document.addEventListener("dblclick", (event) => {
  const image = getFullscreenImage();
  if (image && event.target === image) {
    setFullscreenScale(image, 1);
  }
});

document.addEventListener("fullscreenchange", () => {
  if (document.fullscreenElement || !fullscreenHistoryEntry) {
    return;
  }

  fullscreenHistoryEntry = false;
  if (window.history.state?.journeyImageFullscreen) {
    window.history.back();
  }
});

window.addEventListener("popstate", () => {
  if (!fullscreenHistoryEntry) {
    return;
  }

  fullscreenHistoryEntry = false;
  if (document.fullscreenElement && typeof document.exitFullscreen === "function") {
    document.exitFullscreen().catch((error) => {
      console.error("Could not exit fullscreen.", error);
    });
  }
});

const imageWrappers = document.querySelectorAll("#journey .img_div");
const dismissTouchReveal = new WeakMap();

document.addEventListener("fullscreenchange", () => {
  if (document.fullscreenElement) {
    return;
  }

  fullscreenPointers.clear();
  pinchStartDistance = 0;

  imageWrappers.forEach((wrapper) => {
    wrapper.classList.remove("show-expand");
    wrapper.classList.remove("touch-active");
    const image = wrapper.querySelector(".img_s3");
    if (image instanceof HTMLImageElement) {
      image.style.removeProperty("--fullscreen-scale");
      delete image.dataset.fullscreenScale;
    }

    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement && wrapper.contains(activeElement)) {
      activeElement.blur();
    }
  });
});

imageWrappers.forEach((wrapper) => {
  const image = wrapper.querySelector(".img_s3");
  if (!(image instanceof HTMLImageElement)) {
    return;
  }

  const expandButton = document.createElement("button");
  expandButton.type = "button";
  expandButton.className = "img-expand-button";
  expandButton.setAttribute("aria-label", "View image fullscreen");
  expandButton.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  `;
  wrapper.append(expandButton);

  let hoverTimeout;
  let touchRevealed = false;
  let touchRevealPending = false;
  const scheduleReveal = (pointerType) => {
    window.clearTimeout(hoverTimeout);
    touchRevealed = false;
    touchRevealPending = pointerType === "touch";
    hoverTimeout = window.setTimeout(() => {
      wrapper.classList.add("show-expand");
      touchRevealed = pointerType === "touch";
      touchRevealPending = false;
    }, 1000);
  };

  dismissTouchReveal.set(wrapper, () => {
    window.clearTimeout(hoverTimeout);
    touchRevealed = false;
    touchRevealPending = false;
    wrapper.classList.remove("show-expand");
    wrapper.classList.remove("touch-active");
  });

  image.addEventListener("click", () => {
    if (window.matchMedia("(hover: none)").matches) {
      wrapper.classList.add("touch-active");
      scheduleReveal("touch");
    }
  });

  wrapper.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") {
      scheduleReveal(event.pointerType);
    }
  });

  wrapper.addEventListener("pointerleave", () => {
    if (touchRevealPending) {
      return;
    }

    window.clearTimeout(hoverTimeout);
    if (!touchRevealed) {
      wrapper.classList.remove("show-expand");
    }
  });

  wrapper.addEventListener("focusin", () => {
    wrapper.classList.add("show-expand");
  });

  wrapper.addEventListener("focusout", (event) => {
    if (!wrapper.contains(event.relatedTarget)) {
      wrapper.classList.remove("show-expand");
    }
  });

  expandButton.addEventListener("click", async () => {
    window.clearTimeout(hoverTimeout);
    touchRevealed = false;
    touchRevealPending = false;
    wrapper.classList.remove("touch-active");

    if (typeof image.requestFullscreen !== "function") {
      console.error("Fullscreen is not supported in this browser.");
      return;
    }

    try {
      await image.requestFullscreen();
      if (document.fullscreenElement === image) {
        window.history.pushState({ journeyImageFullscreen: true }, "");
        fullscreenHistoryEntry = true;
      }
    } catch (error) {
      console.error("Could not display the Journey image in fullscreen.", error);
    }
  });
});

document.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "touch") {
    return;
  }

  imageWrappers.forEach((wrapper) => {
    if (event.target instanceof Node && wrapper.contains(event.target)) {
      return;
    }

    dismissTouchReveal.get(wrapper)?.();
  });
});
