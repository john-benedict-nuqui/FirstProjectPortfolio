let fullscreenHistoryEntry = false;

const getFullscreenScale = (image) =>
  Number(image.dataset.fullscreenScale || 1);

const setFullscreenScale = (image, scale) => {
  const boundedScale = Math.min(5, Math.max(1, scale));
  image.dataset.fullscreenScale = String(boundedScale);
  image.style.setProperty("--fullscreen-scale", String(boundedScale));
};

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
  if (
    document.fullscreenElement &&
    typeof document.exitFullscreen === "function"
  ) {
    document.exitFullscreen().catch((error) => {
      console.error("Could not exit fullscreen.", error);
    });
  }
});

const imageWrappers = document.querySelectorAll("#journey .img_div");
const dismissTouchReveal = new WeakMap();
const fullscreenControlTimers = new WeakMap();

const clearFullscreenControlTimer = (wrapper) => {
  window.clearTimeout(fullscreenControlTimers.get(wrapper));
  fullscreenControlTimers.delete(wrapper);
};

const revealFullscreenControl = (wrapper, button) => {
  if (document.fullscreenElement !== wrapper) {
    return;
  }

  wrapper.classList.add("show-expand");
  clearFullscreenControlTimer(wrapper);
  fullscreenControlTimers.set(
    wrapper,
    window.setTimeout(() => {
      fullscreenControlTimers.delete(wrapper);
      if (
        document.fullscreenElement === wrapper &&
        !button.matches(":hover")
      ) {
        wrapper.classList.remove("show-expand");
      }
    }, 1400),
  );
};

document.querySelectorAll("#journey .video-play-button").forEach((button) => {
  button.addEventListener("click", () => {
    const video = document.createElement("video");
    video.className = "video-player";
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;
    video.poster = button.dataset.videoPoster;
    video.src = button.dataset.videoSrc;

    button.parentElement.replaceChildren(video);
    video.play().catch((error) => {
      console.error("Could not start the selected video.", error);
    });
  });
});

document.addEventListener("fullscreenchange", () => {
  imageWrappers.forEach((wrapper) => {
    const expandButton = wrapper.querySelector(".img-expand-button");
    if (document.fullscreenElement === wrapper) {
      if (expandButton instanceof HTMLButtonElement) {
        revealFullscreenControl(wrapper, expandButton);
      }
      return;
    }

    clearFullscreenControlTimer(wrapper);
    wrapper.classList.remove("show-expand");
    wrapper.classList.remove("touch-active");
    const image = wrapper.querySelector(".img_s3");
    if (image instanceof HTMLImageElement) {
      image.style.removeProperty("--fullscreen-scale");
      delete image.dataset.fullscreenScale;
    }

    const activeElement = document.activeElement;
    if (
      activeElement instanceof HTMLElement &&
      wrapper.contains(activeElement)
    ) {
      activeElement.blur();
    }
  });
});

imageWrappers.forEach((wrapper) => {
  const image = wrapper.querySelector(".img_s3");
  if (!(image instanceof HTMLImageElement)) {
    return;
  }

  image.addEventListener(
    "wheel",
    (event) => {
      if (document.fullscreenElement !== wrapper) {
        return;
      }

      event.preventDefault();
      setFullscreenScale(
        image,
        getFullscreenScale(image) * Math.exp(-event.deltaY * 0.002),
      );
    },
    { passive: false },
  );

  let pinchStartDistance = 0;
  let pinchStartScale = 1;
  const getTouchDistance = (touches) =>
    Math.hypot(
      touches[0].clientX - touches[1].clientX,
      touches[0].clientY - touches[1].clientY,
    );

  image.addEventListener(
    "touchstart",
    (event) => {
      if (
        document.fullscreenElement !== wrapper ||
        event.touches.length !== 2
      ) {
        return;
      }

      pinchStartDistance = getTouchDistance(event.touches);
      pinchStartScale = getFullscreenScale(image);
    },
    { passive: true },
  );

  image.addEventListener(
    "touchmove",
    (event) => {
      if (
        document.fullscreenElement !== wrapper ||
        event.touches.length !== 2 ||
        pinchStartDistance === 0
      ) {
        return;
      }

      event.preventDefault();
      setFullscreenScale(
        image,
        pinchStartScale *
          (getTouchDistance(event.touches) / pinchStartDistance),
      );
    },
    { passive: false },
  );

  const resetPinch = (event) => {
    if (event.touches.length < 2) {
      pinchStartDistance = 0;
    }
  };
  image.addEventListener("touchend", resetPinch);
  image.addEventListener("touchcancel", resetPinch);

  image.addEventListener("dblclick", () => {
    if (document.fullscreenElement === wrapper) {
      setFullscreenScale(image, 1);
    }
  });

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

  wrapper.addEventListener("pointermove", () => {
    revealFullscreenControl(wrapper, expandButton);
  });
  wrapper.addEventListener("pointerleave", () => {
    if (document.fullscreenElement === wrapper) {
      clearFullscreenControlTimer(wrapper);
      wrapper.classList.remove("show-expand");
    }
  });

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

    if (document.fullscreenElement === wrapper) {
      try {
        await document.exitFullscreen();
      } catch (error) {
        console.error("Could not exit fullscreen.", error);
      }
      return;
    }

    if (typeof wrapper.requestFullscreen !== "function") {
      console.error("Fullscreen is not supported in this browser.");
      return;
    }

    try {
      await wrapper.requestFullscreen();
      if (document.fullscreenElement === wrapper) {
        window.history.pushState({ journeyImageFullscreen: true }, "");
        fullscreenHistoryEntry = true;
      }
    } catch (error) {
      console.error(
        "Could not display the Journey image in fullscreen.",
        error,
      );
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
