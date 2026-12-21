let fullscreenHistoryEntry = false;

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

  imageWrappers.forEach((wrapper) => {
    wrapper.classList.remove("show-expand");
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
    }, 2000);
  };

  dismissTouchReveal.set(wrapper, () => {
    window.clearTimeout(hoverTimeout);
    touchRevealed = false;
    touchRevealPending = false;
    wrapper.classList.remove("show-expand");
  });

  image.addEventListener("click", () => {
    if (window.matchMedia("(hover: none)").matches) {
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
